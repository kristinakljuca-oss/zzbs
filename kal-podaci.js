/* ═══════════════════════════════════════════════════════════════════════
   ZAJEDNO ZA BOLJE SUTRA · podaci mjesečnog kalendara
   Termini se čuvaju na mobitelu/računalu (po mjesecima) i šalju u list „Termini”
   preko istog reda slanja kao i ostatak aplikacije (ZP.uRed → kalendarSpremi).
   ═══════════════════════════════════════════════════════════════════════ */
'use strict';
var U = {
  id: function (p) { return (p || 'X') + '-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase(); },
  sad: function () { return new Date().toISOString(); },
  pad: function (n) { return String(n).padStart(2, '0'); },
  iso: function (d) { return d.getFullYear() + '-' + U.pad(d.getMonth() + 1) + '-' + U.pad(d.getDate()); },
  izIso: function (s) { var p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); },
  hr: function (s) { if (!s) return ''; var p = s.split('-'); return (+p[2]) + '.' + (+p[1]) + '.' + p[0] + '.'; },
  hr2: function (s) { if (!s) return ''; var p = s.split('-'); return p[2] + '.' + p[1] + '.' + p[0] + '.'; },
  dan: function (s) { return (U.izIso(s).getDay() + 6) % 7; },
  min: function (t) { if (!t) return 0; var p = t.split(':').map(Number); return p[0] * 60 + (p[1] || 0); },
  vrijeme: function (e) { return e.od ? (e.od + (e.do ? '–' + e.do : '')) : ''; },
  trajanje: function (e) {
    if (!e.od || !e.do) return U.vrijeme(e);
    var m = U.min(e.do) - U.min(e.od); if (m <= 0) return U.vrijeme(e);
    var h = m / 60, hs = Number.isInteger(h) ? String(h) : h.toFixed(1).replace('.', ',');
    return e.od + ' – ' + e.do + ' (' + hs + ' h)';
  },
  esc: function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); },
  slug: function (s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 60); },
  preuzmi: function (blob, ime) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ime; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  },
  b64: function (blob) { return ZP.b64(blob); },
  dataUrl: function (blob) { return new Promise(function (r) { var f = new FileReader(); f.onload = function () { r(f.result); }; f.readAsDataURL(blob); }); },
  slikaUrl: function (url) { return fetch(url).then(function (r) { return r.blob(); }).then(U.dataUrl).catch(function () { return url; }); },
  toast: function (t) { toast(t); }
};
var P = { post: { ime: '' } };   // ime za metapodatke dokumenata (Word)

var KS = {
  kalendar: [],
  ucitano: {},
  ym: function (iso) { return String(iso).slice(0, 7); },
  /* zapisi jednog mjeseca u lokalnoj kopiji */
  _spremiLokalno: function (ym) {
    var lista = KS.kalendar.filter(function (e) { return KS.ym(e.datum) === ym; });
    return ZP.kesSpremi('kal_' + ym, { vrijeme: Date.now(), r: lista });
  },
  _spoji: function (dolazni) {
    var mapa = {}; KS.kalendar.forEach(function (e) { mapa[e.id] = e; });
    dolazni.forEach(function (z) { var l = mapa[z.id]; if (!l || String(z.azurirano || '') >= String(l.azurirano || '')) mapa[z.id] = z; });
    KS.kalendar = Object.keys(mapa).map(function (k) { return mapa[k]; });
  },
  /* učitaj mjesec (lokalno odmah, s Diska kad ima mreže); cb kad stignu novi podaci */
  osiguraj: function (ym, cb) {
    if (KS.ucitano[ym]) return;
    KS.ucitano[ym] = 'u tijeku';
    ZP.kesUzmi('kal_' + ym).then(function (k) {
      if (k && k.r) { KS._spoji(k.r); if (cb) cb(); }
      return ZP.postavke();
    }).then(function (p) {
      if (!p || !p.url || !p.token || !naMrezi()) { KS.ucitano[ym] = true; return; }
      return ZP.redSvi().then(function (red) {
        var ceka = red.some(function (q) { return q.tip === 'kalendar' && q.status !== 'gotovo'; });
        return ZP.api('kalendarMjeseca', ym).then(function (lista) {
          // dok lokalne izmjene čekaju slanje, lokalna verzija ima prednost
          if (ceka) lista = lista.filter(function (z) { return !KS.kalendar.some(function (e) { return e.id === z.id && String(e.azurirano || '') >= String(z.azurirano || ''); }); });
          KS._spoji(lista); KS.ucitano[ym] = true;
          return KS._spremiLokalno(ym).then(function () { if (cb) cb(); });
        });
      });
    }).catch(function (e) { KS.ucitano[ym] = true; console.warn(e); });
  },
  osvjeziSve: function () { KS.ucitano = {}; return Promise.resolve(); },
  _poslije: function (zapisi) {
    var mj = {}; zapisi.forEach(function (z) { mj[KS.ym(z.datum)] = 1; });
    return Promise.all(Object.keys(mj).map(function (ym) {
      return KS._spremiLokalno(ym).then(function () { return ZP.tx('kes', 'readwrite', function (s) { return s.delete('termini_' + ym); }); });
    }));
  },
  spremi: function (lista, z) {
    z.azurirano = U.sad();
    var i = KS.kalendar.findIndex(function (x) { return x.id === z.id; });
    if (i >= 0) KS.kalendar[i] = z; else KS.kalendar.push(z);
    return KS._poslije([z]).then(function () {
      return ZP.uRed({ tip: 'kalendar', zapisi: [z], ime: 'Kalendar · ' + (z.obrisano ? 'brisanje ' : '') + (z.naziv || z.sifra) + ' ' + U.hr(z.datum) });
    }).then(function () { return z; });
  },
  spremiVise: function (lista, zapisi) {
    var t = U.sad();
    zapisi.forEach(function (z) { z.azurirano = t; var i = KS.kalendar.findIndex(function (x) { return x.id === z.id; }); if (i >= 0) KS.kalendar[i] = z; else KS.kalendar.push(z); });
    var dijelovi = []; for (var i = 0; i < zapisi.length; i += 60) dijelovi.push(zapisi.slice(i, i + 60));
    return KS._poslije(zapisi).then(function () {
      return dijelovi.reduce(function (p, d) { return p.then(function () { return ZP.uRed({ tip: 'kalendar', zapisi: d, ime: 'Kalendar · ' + d.length + ' termina' }); }); }, Promise.resolve());
    });
  },
  /* studeni 2026. iz Majinog Excela – jednom, ako kalendar za taj mjesec još nema podataka */
  pocetniPodaci: function () {
    var paketi = [];
    if (typeof ZZ_SEED_KALENDAR !== 'undefined') paketi.push({ kljuc: 'kal_seed', ym: '2026-11', lista: ZZ_SEED_KALENDAR });
    if (typeof ZZ_SEED_PROSINAC !== 'undefined') paketi.push({ kljuc: 'kal_seed_2026-12', ym: '2026-12', lista: ZZ_SEED_PROSINAC });
    paketi.reduce(function (pr, pk) {
      return pr.then(function () {
        return ZP.kesUzmi(pk.kljuc).then(function (b) {
          if (b) return;
          return ZP.kesUzmi('kal_' + pk.ym).then(function (k) {
            var postoje = {}; (KS.kalendar || []).forEach(function (x) { postoje[x.id] = 1; });
            var l = pk.lista.filter(function (e) { return !postoje[e.id]; }).map(function (e) { return Object.assign({}, e); });
            if ((k && k.r && k.r.length && pk.ym === '2026-11') || !l.length) return ZP.kesSpremi(pk.kljuc, Date.now());
            return KS.spremiVise('kalendar', l).then(function () { return ZP.kesSpremi(pk.kljuc, Date.now()); });
          });
        });
      });
    }, Promise.resolve()).then(function () { if (S.tab === 'kalendar') KAL.render(); }).catch(function (e) { console.warn(e); });
  },
  modal: function (html) { document.getElementById('kmodalBody').innerHTML = html; document.getElementById('kmodal').classList.add('open'); },
  zatvori: function () { document.getElementById('kmodal').classList.remove('open'); document.getElementById('kmodalBody').innerHTML = ''; }
};
document.addEventListener('DOMContentLoaded', function () {
  document.getElementById('kmodalX').onclick = KS.zatvori;
  document.getElementById('kmodal').onclick = function (e) { if (e.target.id === 'kmodal') KS.zatvori(); };
});
