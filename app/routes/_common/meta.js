var helpers = require('../../helpers/helpers');

exports.get = function get(req, res) {
  helpers.setSessions(req, function() {
    var WPAPI = require( 'wpapi' );
    //console.log("getMeta");
    var meta = {};
    var conta = [];
    if (!req.query.generate){
      res.render("_partials/meta_test", {meta:config.meta.editions});
    } else {
      var locales = config.locales || [req.session.sessions.current_lang];
      getMetaSingle(config.editions[conta.length],req);
      function getMetaSingle(val,req) {
        console.log("getMetaSingle "+val);
        var mergedMenu = {};
        var localeConta = [];
        fetchForLocale(locales[0]);
        function fetchForLocale(lang) {
          console.log(config.data_domain+'/'+lang+'/wp-json/wp/v2/meta_data/editions/'+config.prefix+'/'+val);
          var wp = new WPAPI({ endpoint: config.data_domain+'/'+lang+'/wp-json' });
          wp.myCustomResource = wp.registerRoute( 'wp/v2', '/meta_data/(?P<sez>)/(?P<edition>)' );
          wp.myCustomResource().edition(config.prefix+'/'+val).sez("editions").get(function( err, data ) {
            if (err || !data || !data.meta) { console.error("meta error", val, lang, err); return res.status(500).send("meta error: "+val); }
            if (localeConta.length === 0) {
              meta[val] = data.meta.edition;
            }
            mergedMenu[lang] = data.meta.edition.menu[lang] || data.meta.edition.menu[locales[0]];
            localeConta.push(lang);
            if (localeConta.length < locales.length) {
              fetchForLocale(locales[localeConta.length]);
            } else {
              meta[val].menu = mergedMenu;
              conta.push(val);
              if (conta.length==config.editions.length) {
                if (req.query.check){
                  res.render("_partials/meta_test", {meta:meta});
                } else {
                  require('jsonfile').writeFile(config.root+'/cache/'+config.prefix+'_editions.json', meta, function(err) {
                    config.meta.editions = meta;
                    res.render("_partials/meta_test", {meta:config.meta.editions});
                  });
                }
              } else {
                getMetaSingle(config.editions[conta.length],req);
              }
            }
          });
        }
      }
    }
  });
};
//select * from flyer_wp_20_terms,flyer_wp_20_term_relationships,flyer_wp_20_term_taxonomy where flyer_wp_20_term_taxonomy.term_taxonomy_id=flyer_wp_20_term_relationships.term_taxonomy_id and flyer_wp_20_term_taxonomy.term_id=flyer_wp_20_terms.term_id and  flyer_wp_20_term_relationships.object_id =49197;
//wp.taxonomies().taxonomy( 'author' ).terms().get(function( err2, data2 ) {
