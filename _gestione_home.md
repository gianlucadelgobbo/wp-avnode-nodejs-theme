# Gestione home – tutti i siti

---

## Immagini carousel attuali per sito

### MAM
```
https://admin.mediaartmuseum.org/wp-content/uploads/2026/11/andrea-casta-copertina-sito-hypermedia.jpg
https://admin.mediaartmuseum.org/wp-content/uploads/2026/10/wudr.jpg
https://admin.mediaartmuseum.org/wp-content/uploads/2026/09/HyperMedia-Main.jpg
https://admin.mediaartmuseum.org/wp-content/uploads/2026/09/TEASER-16_9-Gian.jpg
```

### LPM
```
https://liveperformersmeeting.net/files/2026/05/LPM_2026.jpg
https://liveperformersmeeting.net/files/2026/05/LPM_Call_2026.jpg
https://liveperformersmeeting.net/files/2024/08/LPM25-call-16-9.jpg
https://liveperformersmeeting.net/files/2020/02/LPM2020-visual-avnode-1.jpg
https://liveperformersmeeting.net/files/2022/02/LPM2022-main.jpg
```

### LCF
```
https://livecinemafestival.com/files/2026/05/LCF2026-main.jpg
https://livecinemafestival.com/files/2026/05/LCF2026-main-v.jpg
```

### FOTONICA
```
https://fotonicafestival.com/files/2026/05/F2026-Main.jpg
```

### CHROMOSPHERE
```
https://chromosphere.eu/files/2024/02/cromosphere-main.jpg
https://chromosphere.eu/files/2025/05/2024-Debrecen-MAIN.jpg
https://chromosphere.eu/files/2025/02/2025-athens-MAIN.jpg
https://chromosphere.eu/files/2024/11/2024-Rome-MAIN.jpg
https://chromosphere.eu/files/2024/11/2024-Lyon-MAIN.jpg
https://chromosphere.eu/files/2024/09/2024-Krakow-MAIN.jpg
https://chromosphere.eu/files/2020/05/07_chromosphere.jpg
```

### VISUALSOUND
```
https://visualsound.org/files/2025/09/16-9_VisualSound.jpg
https://visualsound.org/files/2025/09/9-16_VisualSound.jpg
https://visualsound.org/files/2026/03/Visual-Sound-2026-480x270.jpg
https://visualsound.org/files/2026/03/VS_International-1920x1080-1-480x270.jpg
https://visualsound.org/files/2026/03/Visual-Sound-Wednesdays-1-480x270.jpg
```

### VISUALSOUNDACADEMY
```
https://admin.visualsoundacademy.com/wp-content/uploads/2026/06/VSA2026.jpg
```

### DIGITALATIUM
```
https://digitalatium.fotonicafestival.com/files/2024/05/digitalatium-main.jpg
```

### ELECTROKIDS
```
https://electrokids.net/files/2024/02/electrokids-2024-main-img.jpg
```

### AVNODE
```
https://avnode.net/files/2020/05/home-lpm2015-2018.jpg
https://avnode.net/files/2020/05/home-join.jpg
https://avnode.net/files/2020/05/home-social-media.jpg
```

### FLYER / GIANLUCADELGOBBO / LINUXCLUB / SHOCKART / WAM *(partial condiviso)*
```
https://flyer.it/files/2020/05/00_lpm.jpg
https://flyer.it/files/2020/05/01_avnode.jpg
https://flyer.it/files/2020/05/02_no-borders.jpg
https://flyer.it/files/2020/05/03_lcf.jpg
https://flyer.it/files/2020/05/04_lcf_app.jpg
https://flyer.it/files/2020/05/05_NYE-moon.jpg
https://flyer.it/files/2020/05/06_fotonica.jpg
https://flyer.it/files/2020/05/07_chromosphere.jpg
https://flyer.it/files/2020/05/08_pinball.jpg
https://flyer.it/files/2020/05/09_pong.jpg
https://flyer.it/files/2020/05/10_vjtelevision.jpg
https://flyer.it/files/2020/05/11_2015-2018-Europe.jpg
https://flyer.it/files/2020/05/11_mapping-SA.jpg
https://flyer.it/files/2020/05/12_onnframe.jpg
https://flyer.it/files/2020/05/13_pinball.jpg
```

---

---

## 1. Generatore cache home (`createcache`)

La home di ogni sito è salvata su file JSON in `cache/`. Va rigenerata dopo modifiche ai contenuti WP.

**URL per rigenerare:**
- lingua default → `https://<dominio>/?createcache=1`
- altre lingue → `https://<dominio>/<lang>/?createcache=1`

**Automatico al deploy** tramite `warmup.sh` (vedi sezione 3).

**Manuale** (esempio MAM):
```
https://mediaartmuseum.org/?createcache=1
https://mediaartmuseum.org/en/?createcache=1
```

---

## 2. Generatore meta (`generate`)

Il file meta contiene titoli, descrizioni, menu e dati delle edizioni. Va rigenerato dopo modifiche in WP alle pagine, edizioni o menu.

**URL per rigenerare:**
```
https://<dominio>/meta/?generate=1
```

Va lanciato **prima** del `createcache`, perché la home usa i dati meta.

**Manuale** (esempio MAM):
```
https://mediaartmuseum.org/meta/?generate=1
```

---

## 3. Warmup automatico al deploy

Lo script `warmup.sh` lancia `/meta/?generate=1` e `/?createcache=1` per tutti i siti dopo ogni deploy.

**Siti e lingue gestiti:**

| Dominio | Lingue |
|---------|--------|
| liveperformersmeeting.net | en it |
| livecinemafestival.com | en it |
| chromosphere.eu | en |
| vjtelevision.com | en |
| shockart.net | en it |
| linux-club.org | it |
| wam.flyer.it | en it |
| fotonicafestival.com | en it |
| flxer.net | en it |
| gianlucadelgobbo.net | en it |
| pacnetwork.org | it |
| electrokids.net | it |
| digitalatium.fotonicafestival.com | en it |
| visualsound.org | it en |
| visualsoundacademy.com | it en |
| flyer.it | en it |
| mediaartmuseum.org | en it |

**Lancio manuale:**
```bash
bash warmup.sh
```

**Al deploy** (`deploy.sh`): viene eseguito automaticamente dopo il reload di pm2.

---

## 4. Carousel home – come funziona (MAM – già fatto)

Le slide vengono prese dagli **attachment WP della pagina home** via REST API.

Per ogni attachment in WP admin:
- **Alt Text** → testo alternativo dell'immagine
- **Caption** → URL del link (es. `/editions/hypermedia/`), vuoto = nessun link
- **Ordine** → drag & drop con WP Better Attachments (richiede snippet PHP, vedi §6)

Le slide con caption che punta a un evento `/calendar/<slug>/` già terminato vengono **nascoste automaticamente**.

Lo **slideshow FireTV** (`/slideshow/`) usa gli stessi attachment della home.

---

## 5. Stato automazione carousel per sito

| Sito | Home automatica | Slideshow automatico | home_page_id | Snippet PHP WP |
|------|:-:|:-:|:-:|:-:|
| **mam** | ✅ | ✅ | 2 | ⬜ |
| **lpm** | ⬜ | ⬜ | ? | ⬜ |
| **lcf** | ⬜ | ⬜ | ? | ⬜ |
| **fotonica** | ⬜ | – | ? | ⬜ |
| **chromosphere** | ⬜ | – | ? | ⬜ |
| **visualsound** | ⬜ | – | ? | ⬜ |
| **visualsoundacademy** | ⬜ | – | ? | ⬜ |
| **digitalatium** | ⬜ | – | ? | ⬜ |
| **electrokids** | ⬜ | – | ? | ⬜ |
| **avnode** | ⬜ | – | ? | ⬜ |
| **flyer** | ⬜ | – | ? | ⬜ |
| **gianlucadelgobbo** | ⬜ | – | ? | ⬜ |
| **linuxclub** | ⬜ | – | ? | ⬜ |
| **shockart** | ⬜ | – | ? | ⬜ |
| **wam** | ⬜ | – | ? | ⬜ |

> flyer / gianlucadelgobbo / linuxclub / shockart / wam condividono `_partials/carousel.pug`  
> lpm e lcf hanno uno slideshow dedicato (kiosk FireTV)

---

## 6. Snippet PHP per ordine drag & drop (una volta per sito WP)

Va nel `functions.php` del tema attivo di ogni WP admin:

```php
// Abilita menu_order come orderby per la REST API media
add_filter('rest_media_collection_params', function($params) {
    $params['orderby']['enum'][] = 'menu_order';
    return $params;
});

// Includi menu_order nel response dei media
add_filter('rest_prepare_attachment', function($response, $post, $request) {
    $response->data['menu_order'] = (int) $post->menu_order;
    return $response;
}, 10, 3);
```

Senza questo snippet il codice usa automaticamente `orderby=date` come fallback.

---

## 7. Checklist per automatizzare un nuovo sito

1. Trovare il **page ID** della home in WP: `post.php?post=ID&action=edit`
2. Aggiungere `"home_page_id": ID` nel blocco del sito in `config/default.json`
3. Aggiornare `app/routes/index_<sito>.js` per usare `getCarousel` (come `index_mam.js`)
4. Aggiornare `app/views/<sito>/index.pug` per iterare su `carousel` dinamico
5. Se ha slideshow: aggiornare route in `router_<sito>.js` e template `slideshow.pug`
6. Aggiungere lo snippet PHP nel WP del sito
7. Caricare gli attachment della pagina home in WP con alt + caption
8. Deploy + warmup

---

## 8. Aggiornare le slide senza deploy

1. WP admin del sito → pagina home in modifica
2. Con WP Better Attachments: carica, rimuovi, trascina per riordinare
3. Imposta **Alt Text** e **Caption** (URL link) per ciascuna immagine
4. Le slide si aggiornano al prossimo caricamento della home — nessun deploy necessario
