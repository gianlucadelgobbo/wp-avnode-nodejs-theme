# Procedura nuova edizione

Procedura completa per aggiungere una nuova edizione a LPM, VSA o altri siti con edizioni.
Usata anche come spec per lo script Python di automazione.

---

## Siti con edizioni — dati di riferimento

| Sito | `prefix` | `data_domain` | `editions` slug corrente | AVnode slug corrente |
|------|----------|---------------|--------------------------|----------------------|
| lpm | `lpm` | `https://flyer.dev.flyer.it` | `2026-rome` | `lpm-2026-rome` |
| visualsoundacademy | `visualsoundacademy` | `https://admin.visualsoundacademy.com` | `2026-academy` | `visual-sound-academy-2026` |

---

## Variabili da definire prima di iniziare

| Variabile | Esempio LPM | Esempio VSA |
|-----------|-------------|-------------|
| `SITO` | `lpm` | `visualsoundacademy` |
| `DATA_DOMAIN` | `https://flyer.dev.flyer.it` | `https://admin.visualsoundacademy.com` |
| `FRONTEND_DOMAIN` | `https://liveperformersmeeting.net` | `https://visualsoundacademy.com` |
| `SLUG_OLD` | `2026-rome` | `2026-academy` |
| `SLUG_NEW` | `2027-rome` | `2027-academy` |
| `AVNODE_SLUG_OLD` | `lpm-2026-rome` | `visual-sound-academy-2026` |
| `AVNODE_SLUG_NEW` | `lpm-2027-rome` | `visual-sound-academy-2027` |
| `IMAGE_SRC` | `/files/2027/05/LPM_2027.jpg` | `https://admin.visualsoundacademy.com/wp-content/uploads/2027/.../VSA2027.jpg` |

---

## Passi

### 1. WordPress — duplica l'edizione

**Azione automatizzata (Claude via PHP/WP-CLI su server WP):**

Duplica la pagina edizione più recente (`SLUG_OLD`) con tutti i suoi figli via script PHP + `wp eval-file`. Vedi sezione "Implementazione via WP-CLI" in fondo.

- Copia ogni post: titolo, contenuto, excerpt, tutti i custom fields (`wpcf-*`) incluso `_thumbnail_id` (featured image)
- Salta solo `_edit_lock` e `_edit_last`
- Sostituisce già in questa fase `AVNODE_SLUG_OLD` → `AVNODE_SLUG_NEW` nel contenuto
- Pubblica solo la pagina root; tutto il resto rimane in bozza
- Aggiorna year (es. `2026`→`2027`), edizione romana (es. `XXVII`→`XXVIII`), date, slug dei giorni, `wpcf-startdate`, `wpcf-enddate`, `data_evento`
- Aggiorna `days=YYYY-MM-DD` nei campi `wpcf-row-X-col-Y-html-box` di ogni pagina giorno
- Aggiorna i link ai giorni nel `post_content` della pagina program (es. `thursday-22` → `thursday-8`)
- Aggiorna la deadline nel testo (cerca la struttura con `<s>` già esistente)

**Azione manuale (Gianluca) — dati necessari prima di iniziare:**
- `SLUG_NEW` (es. `2027-rome`)
- Date evento (giorni mese/anno — per calcolare slug giorni e timestamp Unix)
- Numero edizione romana (incrementa manualmente ogni anno)
- `AVNODE_SLUG_NEW` (chiedi dopo step 3)

**Come trovare i figli via WP-CLI:**
```bash
wp --path=/sites/dev.flyer --url=https://flyer.dev.flyer.it post get {ROOT_ID} --field=ID
wp --path=/sites/dev.flyer --url=https://flyer.dev.flyer.it post list --post_parent={ROOT_ID} --fields=ID,post_name,post_status
```

### 2. WordPress — logo e info SVG

**Azione manuale (Gianluca):**
> ⚠️ Chiedere a Gianluca di caricare il logo SVG e l'immagine info SVG in WP.
>
> Mostrare il valore attuale del campo `wpcf-header-image` dell'edizione precedente come riferimento.

### 3. AVnode — slug del nuovo evento

**Azione manuale (Gianluca):**
> ⚠️ Chiedere a Gianluca lo slug del nuovo evento su AVnode, mostrando lo slug vecchio come riferimento.

**Pattern slug AVnode:**
- LPM: `lpm-{ANNO}-{CITTÀ}` (es. `lpm-2027-rome`)
- VSA: `visual-sound-academy-{ANNO}` (es. `visual-sound-academy-2027`)

### 4. SCSS — crea i file per la nuova edizione

Duplica i file `SLUG_OLD`, sostituisce `SLUG_OLD` con `SLUG_NEW` nel contenuto.

| Sito | File da creare |
|------|---------------|
| lpm | `gulp/sass/lpm/css/style.lpm.{SLUG_NEW}.scss` |
| lpm | `gulp/sass/lpm/combo.lpm.{SLUG_NEW}.min.scss` |
| visualsoundacademy | `gulp/sass/visualsoundacademy/css/style.visualsoundacademy.{SLUG_NEW}.scss` |
| visualsoundacademy | `gulp/sass/visualsoundacademy/combo.visualsoundacademy.{SLUG_NEW}.min.scss` |

Genera i CSS modificando temporaneamente il task default in `gulpfile.js` e poi ripristinando:
```bash
gulp  # con task lpm o visualsoundacademy attivo
```
File compilato: `public/{prefix}/css/combo.{prefix}.{SLUG_NEW}.min.css`

> ⚠️ Ricordare di impostare il colore principale (`$primary`) nel file scss se cambia rispetto all'anno precedente.

### 5. config/default.json

Aggiungere `SLUG_NEW` in **cima** all'array `editions` del sito.

Aggiornare `image_src` con l'immagine principale della nuova edizione.

Aggiornare `last_edition` e `current_edition` → `SLUG_NEW` quando si va online.

> Per VSA `image_src` è un URL assoluto.

### 6. MongoDB — copia dati dall'edizione precedente

**Su server `.219` — database `avnode`, collection `events`:**

Copiare dall'evento `AVNODE_SLUG_OLD` all'evento `AVNODE_SLUG_NEW`:
- `organizationsettings` (struttura base email/program_builder/ecc.) — poi aggiornare le date, vedi sotto
- `schedule` (44 voci per LPM) — poi shiftare le date di +N giorni
- `users`, `web`, `social`, `email`, `partners`

**Shift date schedule:**
Calcolare la differenza in giorni tra la data del vecchio evento e quella del nuovo, applicare come offset in millisecondi a ogni `starttime`/`endtime`.

**Aggiornare partnerships:**
Per ogni user ID nei `partners` dell'evento, aggiungere l'ID MongoDB del nuovo evento al campo `partnerships` degli utenti (`db.users.updateMany`).

### 7. MongoDB — `organizationsettings.call` _(solo LPM, Claude chiede proattivamente)_

Aggiornare i campi `call.calls[]` per ogni call:
- `title`: `LPM {ANNO_OLD} Rome ...` → `LPM {ANNO_NEW} Rome ...`
- `start_date`: apertura call (chiedere a Gianluca)
- `end_date`: chiusura call (chiedere a Gianluca)
- Deadline nel testo (`terms`): aggiornare la struttura `<s>vecchia data</s> <b>nuova data</b>`
- Accommodation nel testo (`terms`): barrare con `<s>...</s>` i paragrafi sull'alloggio (LPM 2027 non ha accommodation)

### 8. Menu di navigazione

Aggiungere la nuova edizione in cima ai dropdown **Gallery**, **Videos** ed **Editions** nel file:

| Sito | File |
|------|------|
| lpm | `app/views/lpm/includes/menu-main.pug` |
| visualsoundacademy | `app/views/visualsoundacademy/includes/menu-main.pug` |

Aggiungere una riga `a.dropdown-item` per ogni sezione, in cima alla lista, con il pattern:
```pug
a.dropdown-item(href=lang_preurl+'/editions/{SLUG_NEW}/gallery/') {LABEL}
```

### 10. Rigenera cache e meta

```
https://{FRONTEND_DOMAIN}/meta/?generate=1
https://{FRONTEND_DOMAIN}/?createcache=1
https://{FRONTEND_DOMAIN}/{secondary_lang}/?createcache=1   ← solo se il sito ha più lingue
```

La lingua secondaria è quella NON default (`default_lang` in config).
LPM: `default_lang=en`, `langs=[en,it]` → secondaria è `/it/`.

### 11. Deploy

```bash
bash deploy.sh
```

---

## Checklist rapida

- [ ] WP: pagina `SLUG_NEW` duplicata e pubblicata (con featured images)
- [ ] WP: date, slug giorni, shortcode, days=, deadline aggiornati
- [ ] WP: logo e info SVG caricati (chiedi a Gianluca)
- [ ] AVnode: evento creato, slug `AVNODE_SLUG_NEW` confermato (chiedi a Gianluca)
- [ ] SCSS: file creati e compilati con `gulp` (colore `$primary` aggiornato se cambia)
- [ ] config: `editions[]`, `image_src`, `last_edition`, `current_edition` aggiornati
- [ ] MongoDB: `organizationsettings`, `schedule`, `users`, `web`, `social`, `email`, `partners` copiati e date aggiornate
- [ ] MongoDB: `partnerships` aggiornato per tutti i partner user
- [ ] MongoDB: `call` aggiornato _(solo LPM)_
- [ ] Menu: `2027-rome` aggiunto in Gallery, Videos, Editions (`menu-main.pug`)
- [ ] Meta + home cache rigenerati
- [ ] Deploy

---

## Implementazione via WP-CLI su server

La duplicazione e l'aggiornamento avvengono via SSH sul server WP (`176.9.142.220`, porta `9922`, utente `hyo`) usando `wp eval-file` con script PHP. Questo evita tutti i problemi di quoting shell con contenuto HTML.

**Server WP:** `176.9.142.220:9922`
**WP path:** `/sites/dev.flyer`
**WP URL:** `https://flyer.dev.flyer.it` (WordPress Multisite — blog_id 20)
**Comando base:** `wp --path=/sites/dev.flyer --url=https://flyer.dev.flyer.it eval-file /tmp/script.php`

### Script PHP di duplicazione

Logica:
1. `get_post($old_id)` per leggere ogni pagina
2. `str_replace($avnode_old, $avnode_new, $content)` sul contenuto
3. `wp_insert_post([...])` per creare la copia con slug aggiornato
4. `get_post_meta($old_id)` + `add_post_meta($new_id, ...)` per copiare tutti i custom fields
5. Saltare solo `_edit_lock` e `_edit_last` — copiare `_thumbnail_id`
6. Status: root = `publish`, figli = `draft`
7. Usare `is_array($values)` prima del foreach sui meta

### Script PHP di aggiornamento date/contenuti

Logica:
1. `str_replace(ANNO_OLD, ANNO_NEW, ...)` su titolo, contenuto, excerpt e tutti i meta
2. Replace edizione romana (es. `XXVII` → `XXVIII`)
3. Rename slug giorni (`post_name`): `thursday-{DD_OLD}` → `thursday-{DD_NEW}` ecc.
4. Aggiornare `wpcf-startdate` / `wpcf-enddate` come Unix timestamp UTC (ora legale Roma: +2h)
5. Aggiornare `data_evento` (stringa, es. `April 8 - 11, 2027`)
6. Sostituire `days=YYYY-MM-DD` nei `wpcf-row-X-col-Y-html-box` con la data corretta per ogni giorno
7. Aggiornare link giorni nel `post_content` della pagina program
8. Aggiornare deadline nel testo (struttura `<s>vecchia</s> <b>nuova</b>`)

### Mappa WP post IDs — LPM 2027-rome

| Slug | ID | Ruolo |
|------|----|-------|
| `2027-rome` | 92741 | root (published) |
| `artists` | 92742 | draft |
| `location` | 92743 | draft |
| `tickets` | 92744 | draft |
| `gallery` | 92745 | draft |
| `videos` | 92746 | draft |
| `partners` | 92747 | draft |
| `program` | 92748 | draft |
| `call-to-participate` | 92749 | draft |
| `thursday-8` | 92750 | draft (figlio di program) |
| `friday-9` | 92751 | draft |
| `saturday-10` | 92752 | draft |
| `sunday-11` | 92753 | draft |
| `av-performances` | 92754 | draft (figlio di program) |
| `live-immersive` | 92755 | draft |
| `vj-dj-sets` | 92756 | draft |
| `live-immersive-contest` | 92757 | draft |
| `av-installations` | 92758 | draft |
| `workshops` | 92759 | draft |
| `av-performances` | 92760 | draft (figlio di call-to-participate) |
| `workshops-lectures` | 92761 | draft |
| `av-installations` | 92762 | draft |
| `live-immersive-contest` | 92763 | draft |
| `volunteers` | 92764 | draft |
| `accomodation-infos` | 92765 | draft |
