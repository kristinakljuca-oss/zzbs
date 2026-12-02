/* ═══════════════════════════════════════════════════════════════════════
   ZAJEDNO ZA BOLJE SUTRA (SF.3.4.08.06.0096) · mobilna aplikacija – logika iz aplikacije Zlatni puls
   Kalendar aktivnosti · Provedba aktivnosti · Komunikacija i vidljivost · Prijave na aktivnosti
   Sve se sprema na mobitel i šalje na Drive kad ima interneta.
   ═══════════════════════════════════════════════════════════════════════ */
var VERZIJA_APP = 'zzbs-2026-12-02o';
var DANI = ['nedjelja', 'ponedjeljak', 'utorak', 'srijeda', 'četvrtak', 'petak', 'subota'];
var MJ = ['siječanj', 'veljača', 'ožujak', 'travanj', 'svibanj', 'lipanj', 'srpanj', 'kolovoz', 'rujan', 'listopad', 'studeni', 'prosinac'];
var MJ_GEN = ['siječnja', 'veljače', 'ožujka', 'travnja', 'svibnja', 'lipnja', 'srpnja', 'kolovoza', 'rujna', 'listopada', 'studenoga', 'prosinca'];
var LOKACIJE = ['MUH', 'Dubrava'];
var MAX_FOTO_ORIGINAL = 8 * 1024 * 1024;

/* Kategorije vidljivosti (iste kao na poslužitelju – ZP_Vidljivost.gs) */
var KATEGORIJE = [
  { id: 'drustvene', naziv: 'Društvene mreže', dulje: 'Društvene mreže (objava)', kanali: ['FB', 'IG', 'TikTok', 'X', 'WhatsApp'], cilj: 0 },
  { id: 'video', naziv: 'Promotivni video', dulje: 'Promotivni video (web i društvene mreže)', kanali: ['FB', 'IG', 'TikTok', 'X', 'YouTube', 'Web'], cilj: 12 },
  { id: 'web_esf', naziv: 'Web – objava ESF+', dulje: 'Web – objava o potpori ESF+', kanali: ['Web'], cilj: 1 },
  { id: 'web', naziv: 'Web stranica', dulje: 'Web stranica (ostale objave)', kanali: ['Web'], cilj: 0 },
  { id: 'plakati', naziv: 'Plakati (min. A2)', dulje: 'Plakati (min. A2)', kanali: ['Plakat'], cilj: 50, brojKomada: true },
  { id: 'letci', naziv: 'Letci', dulje: 'Letci', kanali: ['Letak'], cilj: 5000, brojKomada: true, obavezanBroj: true },
  { id: 'vanjsko', naziv: 'Jumbo / city light', dulje: 'Vanjsko oglašavanje (jumbo plakat / city light)', kanali: ['Jumbo plakat', 'City light'], cilj: 3 },
  { id: 'mediji', naziv: 'PR članci i portali', dulje: 'Mediji – PR članci i portali', kanali: ['Portal', 'Radio', 'TV'], cilj: 8 },
  { id: 'tisak', naziv: 'Objave u tisku', dulje: 'Objave u tisku (min. pola stranice)', kanali: ['Novine', 'Hrvatski umirovljenički list'], cilj: 2 },
  { id: 'rollup', naziv: 'Roll-up banner', dulje: 'Roll-up banner', kanali: ['Roll-up'], cilj: 1 },
  { id: 'dogadjanja', naziv: 'Događanja', dulje: 'Događanja i predstavljanja projekta', kanali: ['Događanje'], cilj: 0 },
  { id: 'sastanak', naziv: 'Sastanak koordinacije', dulje: 'Sastanak koordinacije (komunikacija)', kanali: ['Sastanak'], cilj: 0 }
];
var POZNATE_ORG = ['Matica umirovljenika Hrvatske', 'MUH', 'Dom za starije osobe Dubrava', 'Dom Dubrava', 'Grad Zagreb', 'Hrvatski umirovljenički list',
  'HZJZ', 'Hrvatski Crveni križ', 'Hrvatski Telekom', 'Večernji list', 'Jutarnji list', 'Index.hr', 'Zagreb.info', 'HRT'];

var S = { tab: 'provedba', datum: danas(), mjesec: danas().slice(0, 7), termin: null, prijaveMjesec: danas().slice(0, 7), korisnici: null };

/* ─── ikone ─── */
var I = {
  lijevo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
  desno: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
  foto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/></svg>',
  lista: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h7"/></svg>',
  galerija: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/></svg>',
  mapa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h6l2 2h10v10H3z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  kal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  izv: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h10l4 4v14H5z"/><path d="M8 13l3 3 5-6"/></svg>',
  olovka: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/></svg>',
  mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="7" width="10" height="10" rx="2"/></svg>',
  x: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  ispis: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/></svg>'
};

/* ─── pomoćne ─── */
function $(s, el) { return (el || document).querySelector(s); }
function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function pad(n) { return (n < 10 ? '0' : '') + n; }
function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function danas() { return ymd(new Date()); }
function odYmd(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
function pomakni(s, n) { var d = odYmd(s); d.setDate(d.getDate() + n); return ymd(d); }
function pomakniMj(ym, n) { var p = ym.split('-'); var d = new Date(+p[0], +p[1] - 1 + n, 1); return d.getFullYear() + '-' + pad(d.getMonth() + 1); }
function nazivMj(ym) { var p = ym.split('-'); return MJ[+p[1] - 1] + ' ' + p[0] + '.'; }
function lijepDatum(s) { var d = odYmd(s); return DANI[d.getDay()] + ', ' + d.getDate() + '. ' + MJ_GEN[d.getMonth()] + ' ' + d.getFullYear() + '.'; }
function kratkiDatum(s) { var d = odYmd(s); return d.getDate() + '.' + (d.getMonth() + 1) + '.'; }
function mb(b) { return (b / 1048576).toFixed(b > 10485760 ? 0 : 1) + ' MB'; }
function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').trim(); }
function toast(t, ms) {
  var el = document.createElement('div'); el.className = 'toast'; el.textContent = t;
  document.body.appendChild(el); setTimeout(function () { el.remove(); }, ms || 2800);
}
function greska(e) { console.error(e); toast('Greška: ' + ((e && e.message) || e), 6000); }
function vrijemeT(t) { return (t.pocetak || '') + (t.zavrsetak && t.zavrsetak !== t.pocetak ? '–' + t.zavrsetak : ''); }
function naMrezi() { return navigator.onLine !== false; }
function ekstenzija(file, zadano) {
  var m = /\.([a-z0-9]{2,4})$/i.exec(file.name || '');
  if (m) return m[1].toLowerCase().replace('jpeg', 'jpg').replace('heic', 'jpg');
  var t = (file.type || '').split('/')[1] || zadano;
  return t.replace('jpeg', 'jpg').replace('quicktime', 'mov').replace(/;.*/, '');
}
/** Otvara odabir datoteke: kamera (capture) ili galerija. */
function odaberi(accept, kamera, vise, cb) {
  var inp = document.createElement('input'); inp.type = 'file'; inp.accept = accept;
  if (kamera) inp.setAttribute('capture', 'environment');
  if (vise) inp.multiple = true;
  inp.style.display = 'none'; document.body.appendChild(inp);
  inp.onchange = function () { var f = Array.prototype.slice.call(inp.files || []); inp.remove(); if (f.length) cb(f); };
  inp.click();
}

/* ─── DRAG & DROP i LIJEPLJENJE (Ctrl+V) datoteka s računala ─── */
function vrijemeOznaka() { var d = new Date(); return ymd(d) + '_' + pad(d.getHours()) + '-' + pad(d.getMinutes()) + '-' + pad(d.getSeconds()); }
/** Slike iz međuspremnika dobivaju naziv Screenshot_<datum-vrijeme>.png (ili .jpg). */
function datotekeIzMedjuspremnika(cd) {
  var out = [], oznaka = vrijemeOznaka();
  Array.prototype.slice.call((cd && cd.items) || []).forEach(function (it) {
    if (it.kind !== 'file') return;
    var f = it.getAsFile(); if (!f) return;
    if (/^image\//.test(f.type)) {
      var ext = /jpe?g/i.test(f.type) ? 'jpg' : (f.type.split('/')[1] || 'png').replace(/[^a-z0-9]/gi, '').slice(0, 4);
      var ime = 'Screenshot_' + oznaka + (out.length ? '_' + (out.length + 1) : '') + '.' + ext;
      try { f = new File([f], ime, { type: f.type, lastModified: Date.now() }); } catch (e) { f.name2 = ime; }
    }
    out.push(f);
  });
  if (!out.length && cd && cd.files && cd.files.length) out = Array.prototype.slice.call(cd.files);
  return out;
}
function imaDatoteka(e) { var t = e.dataTransfer && e.dataTransfer.types; return !!t && Array.prototype.indexOf.call(t, 'Files') >= 0; }
/** Zona za ispuštanje: el dobiva obrub dok se datoteka vuče iznad nje; cb(files) prima ispuštene datoteke. */
function zonaIspustanja(el, cb) {
  if (!el) return;
  var dubina = 0;
  el.addEventListener('dragenter', function (e) { if (!imaDatoteka(e)) return; e.preventDefault(); dubina++; el.classList.add('drop-on'); });
  el.addEventListener('dragover', function (e) { if (!imaDatoteka(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; });
  el.addEventListener('dragleave', function () { dubina = Math.max(0, dubina - 1); if (!dubina) el.classList.remove('drop-on'); });
  el.addEventListener('drop', function (e) {
    if (!imaDatoteka(e)) return;
    e.preventDefault(); e.stopPropagation(); dubina = 0; el.classList.remove('drop-on');
    var f = Array.prototype.slice.call(e.dataTransfer.files || []);
    if (f.length) cb(f);
  });
}
function jeSlika(f) { return /^image\//.test(f.type || '') || /\.(jpe?g|png|gif|webp|heic|bmp)$/i.test(f.name || ''); }
function jeVideo(f) { return /^video\//.test(f.type || '') || /\.(mp4|mov|webm|3gp|m4v|avi|mkv)$/i.test(f.name || ''); }
function jePdf(f) { return f.type === 'application/pdf' || /\.pdf$/i.test(f.name || ''); }
var SAVJET_ISPUSTANJA = '<p class="muted small savjet-drop">Na računalu: povucite datoteke ovamo ili zalijepite snimku zaslona (Ctrl+V).</p>';

function thumbnail(file) {
  if (!/^image\//.test(file.type || '')) return Promise.resolve('');
  return createImageBitmap(file).then(function (bmp) {
    var c = document.createElement('canvas'), k = 120 / Math.max(bmp.width, bmp.height);
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', .7);
  }).catch(function () { return ''; });
}
/** Fotografija: najviše 1920 px po duljoj strani, JPEG 80 % (obično 0,3–0,8 MB umjesto 3–8 MB). */
var FOTO_MAX_PX = 1920, FOTO_KVALITETA = 0.8;
function smanjiFoto(file, opc) {
  opc = opc || {};
  var maxPx = opc.px || FOTO_MAX_PX, kval = opc.kvaliteta || FOTO_KVALITETA, prag = opc.prag || 700 * 1024;
  if (file.size <= prag && /jpe?g/i.test(file.type)) return Promise.resolve({ blob: file, mime: 'image/jpeg', ext: 'jpg' });
  return createImageBitmap(file, { imageOrientation: 'from-image' }).then(function (bmp) {
    var k = Math.min(1, maxPx / Math.max(bmp.width, bmp.height));
    var c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    var x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(bmp, 0, 0, c.width, c.height);
    if (bmp.close) bmp.close();
    return new Promise(function (res) {
      c.toBlob(function (b) { res(b && b.size < file.size ? { blob: b, mime: 'image/jpeg', ext: 'jpg' } : { blob: file, mime: file.type || 'image/jpeg', ext: ekstenzija(file, 'jpg') }); }, 'image/jpeg', kval);
    });
  });
}

/** Video: 720p (najviše 1280 px po duljoj strani), ~1,8 Mbit/s, MP4 – oko 13 MB po minuti.
 *  Radi na mobitelu (WebCodecs, hardversko kodiranje). Ako preglednik ne može, šalje se original. */
var VIDEO_MAX_PX = 1280, VIDEO_BITRATE = 1800000, AUDIO_BITRATE = 96000;
function smanjiVideo(file, naNapredak, opc) {
  opc = opc || {};
  var vPx = opc.px || VIDEO_MAX_PX, vBr = opc.bitrate || VIDEO_BITRATE, aBr = opc.audio || AUDIO_BITRATE;
  var MB = window.Mediabunny;
  var original = { blob: file, mime: file.type || 'video/mp4', ext: ekstenzija(file, 'mp4'), smanjeno: false };
  if (!MB || typeof VideoEncoder === 'undefined' || file.size < (opc.prag || 8 * 1024 * 1024)) return Promise.resolve(original);
  var input, conv;
  var aac = MB.canEncodeAudio ? MB.canEncodeAudio('aac').catch(function () { return false; }) : Promise.resolve(false);
  var avc = MB.canEncodeVideo ? MB.canEncodeVideo('avc').catch(function () { return false; }) : Promise.resolve(false);
  return Promise.all([aac, avc]).then(function (mog) {
    var imaAac = mog[0], imaAvc = mog[1];
    var audioOpcije = { bitrate: aBr };
    if (imaAac) audioOpcije.codec = 'aac';        // AAC se reproducira svugdje (Windows, iPhone, e-Kohezija)
    input = new MB.Input({ formats: MB.ALL_FORMATS, source: new MB.BlobSource(file) });
    var output = new MB.Output({ format: new MB.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new MB.BufferTarget() });
    return MB.Conversion.init({
      input: input, output: output, showWarnings: false,
      video: function (track) {
        var w = track.displayWidth, h = track.displayHeight, o = { bitrate: vBr, forceTranscode: true };
        if (imaAvc) o.codec = 'avc';              // H.264 – reproducira se na svakom računalu i mobitelu
        if (Math.max(w, h) > vPx) { if (w >= h) o.width = vPx; else o.height = vPx; }
        return o;
      },
      audio: audioOpcije
    }).then(function (c) {
      conv = c;
      if (!c.isValid) throw new Error('pretvorba nije moguća');
      c.onProgress = function (p) { if (naNapredak) naNapredak(p); };
      return c.execute();
    }).then(function () {
      var buf = output.target.buffer;
      if (!buf || buf.byteLength < 1000 || buf.byteLength >= file.size * 0.9) return original;
      var b = new Blob([buf], { type: 'video/mp4' });
      return { blob: b, mime: 'video/mp4', ext: 'mp4', smanjeno: true };
    });
  }).catch(function (e) { console.warn('Video nije smanjen:', e); return original; })
    .then(function (r) { try { input && input.dispose && input.dispose(); } catch (e) {} return r; });
}

/** Obrada jedna po jedna (štedi memoriju mobitela) uz traku napretka na dnu zaslona. */
S.obrada = Promise.resolve(); S.uObradi = 0;
function uObradu(opis, posao) {
  S.uObradi++; trakaObrade(opis, 0);
  var p = S.obrada.then(function () { trakaObrade(opis, 0); return posao(function (x) { trakaObrade(opis, x); }); });
  S.obrada = p.catch(function () {}).then(function () { S.uObradi--; trakaObrade(); });
  return p;
}
function trakaObrade(opis, x) {
  var el = $('#obradaTraka');
  if (!S.uObradi || !opis) { if (el && !S.uObradi) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'obradaTraka'; el.className = 'obradaTraka'; document.body.appendChild(el); }
  el.innerHTML = '<b>' + esc(opis) + (S.uObradi > 1 ? ' (još ' + (S.uObradi - 1) + ')' : '') + '</b> ' + (x ? Math.round(x * 100) + ' %' : '') +
    '<div class="bar"><i style="width:' + Math.round((x || 0) * 100) + '%"></i></div>';
}

function trajanjeVidea(file) {
  return new Promise(function (res) {
    var v = document.createElement('video'); v.preload = 'metadata'; v.muted = true;
    var url = URL.createObjectURL(file);
    var gotovo = function (d) { URL.revokeObjectURL(url); res(d); };
    v.onloadedmetadata = function () { gotovo(isFinite(v.duration) ? v.duration : 0); };
    v.onerror = function () { gotovo(0); };
    setTimeout(function () { gotovo(0); }, 8000);
    v.src = url;
  });
}

/* ─── podaci s poslužitelja uz pričuvnu kopiju na mobitelu ─── */
function sKesom(kljuc, akcija, args, svjeze) {
  var izMreze = function () {
    return ZP.api.apply(null, [akcija].concat(args || [])).then(function (r) { ZP.kesSpremi(kljuc, { vrijeme: Date.now(), r: r }); return r; });
  };
  return ZP.kesUzmi(kljuc).then(function (k) {
    if (k && (!svjeze || !naMrezi())) {
      if (naMrezi() && Date.now() - k.vrijeme > 5 * 60000) izMreze().then(function () { if (S.osvjezi) S.osvjezi(); }).catch(function () {});
      return k.r;
    }
    if (!naMrezi()) { if (k) return k.r; throw new Error('Nema interneta, a ovi podaci još nisu spremljeni na mobitel.'); }
    return izMreze().catch(function (e) { if (k) return k.r; throw e; });
  });
}
function terminiMjeseca(ym, svjeze) {
  var p = ym.split('-'), zadnji = new Date(+p[0], +p[1], 0).getDate();
  return sKesom('termini_' + ym, 'termini', [ym + '-01', ym + '-' + pad(zadnji)], svjeze);
}
function korisnici(svjeze) { return sKesom('korisnici', 'korisnici', [], svjeze).then(function (k) { S.korisnici = k; return k; }); }

/** Lokalni red (što čeka slanje) za termin / vrstu. */
function redZa(filter) { return ZP.redSvi().then(function (svi) { return svi.filter(filter); }); }

/* ─── okvir: kartice, stanje mreže ─── */
function postaviTab(tab) {
  S.tab = tab; S.osvjezi = null;
  $$('#tabs button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === tab); });
  document.body.classList.toggle('siroko', tab === 'kalendar');
  $('#podnaslov').textContent = { kalendar: 'Mjesečni kalendar aktivnosti', provedba: 'Provedba aktivnosti', vidljivost: 'Komunikacija i vidljivost', prijave: 'Prijave na aktivnosti', hodogram: 'Hodogram i pokazatelji', pregled: 'Pregled evidencije', slanje: 'Slanje i postavke' }[tab];
  window.scrollTo(0, 0);
  ({ kalendar: pocetnaKalendar, provedba: pocetnaProvedba, vidljivost: pocetnaVidljivost, prijave: pocetnaPrijave, hodogram: pocetnaHodogram, pregled: pocetnaPregled, slanje: pocetnaSlanje })[tab]();
}
/** Kamo idu datoteke ispuštene/zalijepljene izvan zona: otvoreni termin ili novi element vidljivosti. */
function ciljUmetanja() {
  if (S.tab === 'provedba' && S.termin && $('#tSadrzaj')) { var t = S.termin; return function (f, uNap) { rasporediUTermin(t, f, uNap); }; }
  if (S.tab === 'vidljivost' && S.vid && S.vid.dodajDokaz && $('#vDat')) { var V = S.vid; return function (f) { V.dodajDokaz(f); toast('Dodano u dokaz: ' + f.length + '.'); }; }
  return null;
}
function osvjeziStanjeMreze() {
  ZP.redSvi().then(function (svi) {
    var ceka = svi.filter(function (q) { return q.status !== 'gotovo'; });
    var salje = svi.some(function (q) { return q.status === 'salje'; });
    var b = $('#mreza');
    b.className = 'mreza' + (!naMrezi() ? ' off' : salje ? ' salje' : '');
    b.textContent = !naMrezi() ? (ceka.length ? 'Bez mreže · čeka ' + ceka.length : 'Bez mreže') : salje ? 'Šaljem… (' + ceka.length + ')' : ceka.length ? 'Čeka ' + ceka.length : 'Sve poslano ✓';
    var bd = $('#badge'); bd.textContent = ceka.length; bd.classList.toggle('hidden', !ceka.length);
  });
}
ZP.slusaci.push(function (q) {
  osvjeziStanjeMreze();
  if (S.naPromjenuReda) { clearTimeout(S._t); S._t = setTimeout(function () { if (S.naPromjenuReda) S.naPromjenuReda(q); }, q && q.status === 'salje' && q.napredak ? 150 : 50); }
});
ZP.registrirajSync = function () {
  if (navigator.serviceWorker && navigator.serviceWorker.ready) {
    navigator.serviceWorker.ready.then(function (r) { if (r.sync) return r.sync.register('zzbs-red'); }).catch(function () {});
  }
};

/* ═══ 0. MJESEČNI KALENDAR AKTIVNOSTI (kalendar.js) ═══════════════════ */
function pocetnaKalendar() {
  S.naPromjenuReda = null; S.osvjezi = null;
  KAL.init($('#app'));
}

/* ═══ 1. PROVEDBA AKTIVNOSTI ═════════════════════════════════════════ */
function pocetnaProvedba() {
  S.termin = null; S.naPromjenuReda = null;
  var app = $('#app');
  app.innerHTML =
    '<div class="datebar"><button class="iconbtn" id="prev" aria-label="Prethodni dan">' + I.lijevo + '</button>' +
    '<div class="dan"><b>' + esc(lijepDatum(S.datum)) + '</b><input type="date" id="odabirDatuma" value="' + S.datum + '"></div>' +
    '<button class="iconbtn" id="next" aria-label="Sljedeći dan">' + I.desno + '</button></div>' +
    '<div id="lista"><div class="spinner"></div></div>' +
    '<div class="btnrow"><button class="btn ghost" id="danas">' + I.kal + 'Danas</button><button class="btn ghost" id="pregledMj">' + I.lista + 'Što nedostaje</button></div>';
  $('#prev').onclick = function () { S.datum = pomakni(S.datum, -1); pocetnaProvedba(); };
  $('#next').onclick = function () { S.datum = pomakni(S.datum, 1); pocetnaProvedba(); };
  $('#danas').onclick = function () { S.datum = danas(); pocetnaProvedba(); };
  $('#odabirDatuma').onchange = function (e) { if (e.target.value) { S.datum = e.target.value; pocetnaProvedba(); } };
  $('#pregledMj').onclick = pregledMjeseca;
  var crtaj = function () {
    return Promise.all([terminiMjeseca(S.datum.slice(0, 7)), redZa(function (q) { return q.termin && q.status !== 'gotovo'; })]).then(function (r) {
      if (S.tab !== 'provedba' || S.termin) return;
      var lista = r[0].filter(function (t) { return t.datum === S.datum; }), red = r[1];
      var el = $('#lista');
      if (!lista.length) { el.innerHTML = '<div class="prazno">Za ovaj dan nema aktivnosti u kalendaru.</div>'; return; }
      el.innerHTML = lista.map(function (t, i) { return karticaTermina(t, i, red.filter(function (q) { return q.termin.kljuc === t.kljuc; })); }).join('');
      lista.forEach(function (t, i) { $('#t' + i).onclick = function () { otvoriTermin(t); }; });
    }).catch(function (e) { $('#lista').innerHTML = '<div class="obavijest bad">' + esc(e.message) + '</div>'; });
  };
  S.osvjezi = crtaj; S.naPromjenuReda = crtaj;
  crtaj();
}

function karticaTermina(t, i, red) {
  var s = t.stanje, cls = s ? (s.status === 'POTPUNO' ? 'potpuno' : 'nepotpuno') : '';
  var chips = '';
  if (s) {
    chips += '<span class="chip ' + (s.fotografije >= 2 ? 'ok' : 'bad') + '">Foto ' + s.fotografije + '</span>';
    chips += '<span class="chip ' + (s.video >= 1 ? 'ok' : 'bad') + '">Video ' + s.video + '</span>';
    chips += '<span class="chip ' + (s.potpisne >= 1 ? 'ok' : 'bad') + '">Lista ' + s.potpisne + '</span>';
    chips += '<span class="chip ' + (s.izvjesce ? 'ok' : 'warn') + '">Izvješće ' + (s.izvjesce ? '✓' : '–') + '</span>';
  } else chips += '<span class="chip">Još ništa predano</span>';
  if (red.length) chips += '<span class="chip gold">Na mobitelu čeka ' + red.length + '</span>';
  return '<button class="card termin ' + cls + '" id="t' + i + '"><div class="red1"><span class="naziv">' + esc(t.kratko || t.aktivnost) + '</span>' +
    '<span class="vrijeme">' + esc(vrijemeT(t)) + '</span></div>' +
    '<div class="mjesto">' + esc(t.sifra) + ' · ' + esc(t.lokacija) + (t.mjesto ? ' · ' + esc(t.mjesto) : '') + (t.voditelj ? ' · ' + esc(t.voditelj) : '') + '</div>' +
    '<div class="chips">' + chips + '</div></button>';
}

function pregledMjeseca() {
  var ym = S.datum.slice(0, 7);
  $('#app').innerHTML = '<button class="btn link back" id="natrag">' + I.lijevo + 'Natrag</button><h2>Što nedostaje</h2>' +
    '<div class="mjesec"><button class="iconbtn" id="snPrev" aria-label="Prethodni mjesec">' + I.lijevo + '</button><b>' + esc(nazivMj(ym)) + '</b><button class="iconbtn" id="snNext" aria-label="Sljedeći mjesec">' + I.desno + '</button></div>' +
    '<div id="pl"><div class="spinner"></div></div>';
  $('#natrag').onclick = pocetnaProvedba;
  $('#snPrev').onclick = function () { S.datum = pomakniMj(ym, -1) + '-01'; pregledMjeseca(); };
  $('#snNext').onclick = function () { S.datum = pomakniMj(ym, 1) + '-01'; pregledMjeseca(); };
  terminiMjeseca(ym, true).then(function (lista) {
    var dan = danas();
    var nep = lista.filter(function (t) { return t.datum <= dan && (!t.stanje || t.stanje.status !== 'POTPUNO'); });
    var bezIzv = lista.filter(function (t) { return t.stanje && t.stanje.status === 'POTPUNO' && !t.stanje.izvjesce; });
    var red = function (t) {
      var s = t.stanje || { fotografije: 0, video: 0, potpisne: 0 }, f = [];
      if (s.fotografije < 2) f.push('fotografije (' + s.fotografije + '/2)');
      if (s.video < 1) f.push('video');
      if (s.potpisne < 1) f.push('potpisna lista');
      return '<li data-k="' + esc(t.kljuc) + '"><span class="ime"><b>' + kratkiDatum(t.datum) + ' ' + esc(t.pocetak) + '</b> ' + esc(t.kratko || t.aktivnost) + ' · ' + esc(t.lokacija) +
        '<br><span class="muted small">' + (f.length ? 'Nedostaje: ' + f.join(', ') : 'Čeka pripremu i izvješće') + '</span></span>' + I.desno + '</li>';
    };
    $('#pl').innerHTML = '<div class="card"><h3>Nepotpuno (' + nep.length + ')</h3>' + (nep.length ? '<ul class="popis">' + nep.map(red).join('') + '</ul>' : '<p class="muted">Sve održane aktivnosti imaju dokaze. 🎉</p>') + '</div>' +
      '<div class="card"><h3>Dokazi predani, čeka se izvješće (' + bezIzv.length + ')</h3>' + (bezIzv.length ? '<ul class="popis">' + bezIzv.map(red).join('') + '</ul>' : '<p class="muted">Nema.</p>') +
      '<p class="muted small">Pripremu i izvješće piše Claude u tjednom zadatku i sprema ih u mapu termina.</p></div>';
    $$('#pl li[data-k]').forEach(function (li) {
      li.onclick = function () { var t = lista.filter(function (x) { return x.kljuc === li.getAttribute('data-k'); })[0]; if (t) { S.datum = t.datum; otvoriTermin(t); } };
    });
  }).catch(function (e) { $('#pl').innerHTML = '<div class="obavijest bad">' + esc(e.message) + '</div>'; });
}

function otvoriTermin(t) {
  S.termin = t;
  $('#app').innerHTML = '<button class="btn link back" id="natrag">' + I.lijevo + 'Svi termini</button>' +
    '<div class="card thead"><span class="sifra">' + esc(t.sifra) + '</span><h2>' + esc(t.aktivnost || t.kratko) + '</h2>' +
    '<dl><dt>Datum</dt><dd>' + esc(lijepDatum(t.datum)) + '</dd>' + (t.pocetak ? '<dt>Vrijeme</dt><dd>' + esc(vrijemeT(t)) + '</dd>' : '') +
    '<dt>Lokacija</dt><dd>' + esc(t.lokacija) + '</dd>' + (t.mjesto ? '<dt>Mjesto</dt><dd>' + esc(t.mjesto) + '</dd>' : '') +
    (t.voditelj ? '<dt>Voditelj/ica</dt><dd>' + esc(t.voditelj) + '</dd>' : '') + '</dl></div><div id="tSadrzaj"><div class="spinner"></div></div>';
  $('#natrag').onclick = pocetnaProvedba;
  S.naPromjenuReda = function () {
    var a = document.activeElement;
    if (a && a.id === 'napTekst') { a.onblur = function () { a.onblur = null; if (S.termin === t) crtajTermin(t); }; return; }
    crtajTermin(t);
  };
  crtajTermin(t);
  if (naMrezi()) {                    // otvori/stvori mapu na Driveu i osvježi što je predano
    ZP.mapaTermina(t).then(function (m) { return ZP.api('stanjeMape', m.folderId, t); })
      .then(function (st) { return ZP.kesSpremi('stanje_' + t.kljuc, st); })
      .then(function () { if (S.termin === t) crtajTermin(t); }).catch(function () {});
  }
}

function crtajTermin(t) {
  Promise.all([ZP.kesUzmi('stanje_' + t.kljuc), ZP.kesUzmi('mapa_' + t.kljuc), redZa(function (q) { return q.termin && q.termin.kljuc === t.kljuc && (q.status !== 'gotovo' || Date.now() - q.gotovo < 60000); })])
    .then(function (r) {
      if (S.termin !== t) return;
      var st = r[0] || { datoteke: [], stanje: t.stanje || { fotografije: 0, video: 0, potpisne: 0, izvjesce: false, kalendar: false } };
      var mapa = r[1], red = r[2], s = st.stanje, dat = st.datoteke || [];
      var vrste = function (v) { return dat.filter(function (d) { return d.vrsta === v; }); };
      var redV = function (v) { return red.filter(function (q) { return (q.tip === 'datoteka' && q.vrsta === v) || (v === 'napomena' && q.tip === 'napomena'); }); };
      var cekaV = function (v) { return redV(v).filter(function (q) { return q.status !== 'gotovo'; }).length; };
      var html = '';
      html += dupliBanner(t);
      if (s.status === 'POTPUNO') html += '<div class="obavijest ok">Predano: fotografije, video i potpisna lista.' + (s.izvjesce ? ' Priprema i izvješće su u mapi.' : ' Pripremu i izvješće napisat će Claude u tjednom zadatku.') + '</div>';
      else if (!naMrezi()) html += '<div class="obavijest warn">Nema interneta – sve što dodate sprema se na mobitel i šalje se samo čim se spojite. Mapa na Driveu stvorit će se automatski.</div>';
      var fb = s.fotografije + cekaV('foto');
      html += sekcija('foto', I.foto, 'Fotografije', 'Potrebno 2–4 fotografije', '<span class="brojac ' + (fb >= 2 ? 'ok' : '') + '">' + fb + ' / 4</span>',
        '<button class="btn primary" data-akc="foto-k">' + I.foto + 'Fotografiraj</button><button class="btn ghost" data-akc="foto-g">' + I.galerija + 'Galerija</button>', vrste('foto'), redV('foto'), SAVJET_ISPUSTANJA);
      var vb = s.video + cekaV('video');
      html += sekcija('video', I.video, 'Video', 'Jedan video do 1 minute', '<span class="brojac ' + (vb >= 1 ? 'ok' : '') + '">' + vb + ' / 1</span>',
        '<button class="btn primary" data-akc="video-k">' + I.video + 'Snimi video</button><button class="btn ghost" data-akc="video-g">' + I.galerija + 'Galerija</button>', vrste('video'), redV('video'), SAVJET_ISPUSTANJA);
      var pb = s.potpisne + cekaV('potpisna');
      html += sekcija('potpisna', I.lista, 'Potpisna lista', 'Fotografija se pretvara u PDF; osobe s liste upisuju se u Prijave', '<span class="brojac ' + (pb >= 1 ? 'ok' : '') + '">' + pb + '</span>',
        '<button class="btn primary" data-akc="lista-k">' + I.foto + 'Fotografiraj</button><button class="btn ghost" data-akc="lista-g">' + I.galerija + 'Slika / PDF</button>', vrste('potpisna'), redV('potpisna'), SAVJET_ISPUSTANJA);
      var kal = vrste('kalendar'), izv = vrste('izvjesce');
      html += '<section class="card sekcija"><div class="glava"><span class="ikona">' + I.kal + '</span><div class="t"><h3>Kalendar aktivnosti</h3><div class="muted">Mjesečni kalendar kopira se u mapu automatski</div></div>' +
        '<span class="brojac ' + (s.kalendar || kal.length ? 'ok' : 'warn') + '">' + (s.kalendar || kal.length ? '✓' : 'čeka') + '</span></div>' + popisDatoteka(kal, I.kal) + '</section>';
      html += '<section class="card sekcija"><div class="glava"><span class="ikona">' + I.izv + '</span><div class="t"><h3>Priprema i izvješće</h3><div class="muted">Piše Claude kad su dokazi predani</div></div>' +
        '<span class="brojac ' + (s.izvjesce || izv.length ? 'ok' : 'warn') + '">' + (s.izvjesce || izv.length ? '✓' : 'čeka') + '</span></div>' + popisDatoteka(izv, I.izv) + '</section>';
      html += sekcija('napomena', I.olovka, 'Napomena uz aktivnost', 'Nije obavezno – upišite samo ako ima nešto za napomenuti', '',
        '', vrste('napomena'), redV('napomena'), '<div class="glas" style="margin-top:10px"><textarea class="unos" id="napTekst" placeholder="Upišite ili izdiktirajte napomenu…"></textarea>' + gumbMic('napTekst') + '</div>' +
        '<div class="btnrow one"><button class="btn gold" id="napSpremi">' + I.olovka + 'Spremi napomenu</button></div>' +
        '<div class="btnrow one"><button class="btn ghost" id="napPrivitak">' + I.lista + 'Priloži datoteku uz napomenu</button></div>' +
        '<p class="muted small">Privitak se sprema u mapu termina kao Napomena_' + esc((mapa && mapa.nazivMape) || '<mapa>') + '_01, _02 … Na računalu ga možete i povući ovamo ili zalijepiti (Ctrl+V) dok pišete napomenu.</p>');
      html += '<div class="btnrow">' + (mapa && mapa.folderUrl ? '<a class="btn ghost" href="' + mapa.folderUrl + '" target="_blank" rel="noopener">' + I.mapa + 'Otvori mapu</a>' : '<span></span>') +
        '<button class="btn ghost" id="naPrijave">Prijave na termin</button></div>' + (mapa ? '<p class="muted small" style="margin-top:14px">Mapa: ' + esc(mapa.putanja || mapa.nazivMape) + '</p>' : '');
      var stariTekst = $('#napTekst') ? $('#napTekst').value : '';
      $('#tSadrzaj').innerHTML = html;
      if (stariTekst) $('#napTekst').value = stariTekst;
      vezivoMic();
      dupliOznaci(t);
      if (naMrezi() && !red.some(function (q) { return q.status !== 'gotovo'; })) {
        if (dat.length) zipAuto(t);
        var medij = dat.filter(function (d) { return d.vrsta === 'foto' || d.vrsta === 'video'; });
        if (medij.length && S.otisci && !S.otisciRadi && medij.some(function (d) { return !S.otisci.some(function (r) { return r[0] === d.id; }); }))
          otisciProvjeri(null, [t.kljuc]).then(function () { if (S.termin === t) crtajTermin(t); }).catch(function () {});
      }
      $$('[data-akc]').forEach(function (b) { b.onclick = function () { akcijaTermina(t, b.getAttribute('data-akc')); }; });
      $$('[data-ponovi]').forEach(function (b) { b.onclick = function () { ponovi(b.getAttribute('data-ponovi')); }; });
      $$('[data-makni]').forEach(function (b) { b.onclick = function () { makniIzReda(b.getAttribute('data-makni')); }; });
      $$('[data-obrisi]').forEach(function (b) { b.onclick = function () { obrisiDatoteku(t, b.getAttribute('data-obrisi'), b.getAttribute('data-ime')); }; });
      $('#napSpremi').onclick = function () {
        var tx = $('#napTekst').value.trim();
        if (!tx) { toast('Napomena je prazna.'); return; }
        ZP.uRed({ tip: 'napomena', termin: t, tekst: tx, ime: 'Napomena: ' + tx.slice(0, 40) }).then(function () { $('#napTekst').value = ''; toast(naMrezi() ? 'Napomena se šalje…' : 'Napomena spremljena na mobitel – poslat će se kad bude interneta.'); });
      };
      $('#naPrijave').onclick = function () { postaviTab('prijave'); otvoriPrijaveTermina(t); };
      $('#napPrivitak').onclick = function () { odaberi('*/*', false, true, function (f) { primiPrivitkeNapomene(t, f); }); };
      zonaIspustanja($('#sek-foto'), function (f) { primiFotografije(t, f.filter(jeSlika)); if (f.some(function (x) { return !jeSlika(x); })) toast('U Fotografije idu samo slike.'); });
      zonaIspustanja($('#sek-video'), function (f) { primiVideo(t, f.filter(jeVideo)); if (f.some(function (x) { return !jeVideo(x); })) toast('U Video idu samo video datoteke.'); });
      zonaIspustanja($('#sek-potpisna'), function (f) { primiListe(t, f.filter(function (x) { return jeSlika(x) || jePdf(x); })); });
      zonaIspustanja($('#sek-napomena'), function (f) { primiPrivitkeNapomene(t, f); });
    });
}

/** Datoteka ispuštena izvan zona ili zalijepljena (Ctrl+V) u otvorenom terminu: slika → Fotografije, video → Video, PDF → Potpisna lista. */
function rasporediUTermin(t, files, uNapomenu) {
  if (uNapomenu) { primiPrivitkeNapomene(t, files); return; }
  var foto = files.filter(jeSlika), vid = files.filter(jeVideo), pdf = files.filter(jePdf);
  var ostalo = files.filter(function (f) { return !jeSlika(f) && !jeVideo(f) && !jePdf(f); });
  if (foto.length) primiFotografije(t, foto);
  if (vid.length) primiVideo(t, vid);
  if (pdf.length) primiListe(t, pdf);
  if (ostalo.length) primiPrivitkeNapomene(t, ostalo);
  toast([foto.length ? foto.length + ' u Fotografije' : '', vid.length ? vid.length + ' u Video' : '', pdf.length ? pdf.length + ' u Potpisnu listu' : '',
    ostalo.length ? ostalo.length + ' kao privitak napomene' : ''].filter(Boolean).join(', ') + '.', 3500);
}

/** Privitak uz napomenu: sprema se u mapu termina kao Napomena_<mapa>_01.<ext>, _02 … (bez prepisivanja). */
function primiPrivitkeNapomene(t, files) {
  files.forEach(function (f) {
    uObradu('Pripremam privitak', function () {
      return thumbnail(f).then(function (th) {
        return ZP.uRed({ tip: 'datoteka', termin: t, vrsta: 'napomena', ime: 'Privitak napomene: ' + (f.name || 'datoteka'), blob: f,
          mime: f.type || 'application/octet-stream', ext: ekstenzija(f, 'bin'), velicina: f.size, thumb: th });
      });
    }).then(function () { toast(naMrezi() ? 'Privitak napomene se šalje…' : 'Privitak spremljen na mobitel – poslat će se kad bude interneta.'); })
      .catch(function () { toast('Datoteka se ne može pročitati: ' + f.name); });
  });
}

function popisDatoteka(dat, ikona) {
  if (!dat.length) return '';
  return '<ul class="popis">' + dat.map(function (d) {
    return '<li><span class="ph">' + ikona + '</span><span class="ime"><a href="' + d.url + '" target="_blank" rel="noopener">' + esc(d.naziv) + '</a></span></li>';
  }).join('') + '</ul>';
}

function sekcija(vrsta, ikona, naslov, opis, brojac, gumbi, datoteke, red, dodatak) {
  var li = datoteke.map(function (d) {
    return '<li><span class="ph">' + ikona + '</span><span class="ime"><a href="' + d.url + '" target="_blank" rel="noopener">' + esc(d.naziv) + '</a>' +
      (d.velicina ? '<br><span class="muted small">' + mb(d.velicina) + '</span>' : '') + '</span>' +
      '<button class="x" aria-label="Obriši" data-obrisi="' + d.id + '" data-ime="' + esc(d.naziv) + '">' + I.x + '</button></li>';
  }).join('');
  li += red.map(stavkaRedaHtml.bind(null, ikona)).join('');
  return '<section class="card sekcija" id="sek-' + vrsta + '"><div class="glava"><span class="ikona">' + ikona + '</span>' +
    '<div class="t"><h3>' + naslov + '</h3><div class="muted">' + opis + '</div></div>' + brojac + '</div>' +
    (li ? '<ul class="popis">' + li + '</ul>' : '') + (gumbi ? '<div class="btnrow">' + gumbi + '</div>' : '') + (dodatak || '') + '</section>';
}

function stavkaRedaHtml(ikona, q) {
  var th = q.thumb ? '<img class="th" src="' + q.thumb + '" alt="">' : '<span class="ph">' + ikona + '</span>';
  var st;
  if (q.status === 'gotovo') st = '<span class="small" style="color:var(--ok);font-weight:700">Poslano ✓</span>';
  else if (q.status === 'greska') st = '<span class="status-err small">Nije poslano: ' + esc(q.greska) + '</span><br><button class="btn link" data-ponovi="' + q.id + '">Pokušaj ponovno</button> <button class="btn link" data-makni="' + q.id + '">Makni</button>';
  else st = '<span class="muted small">' + (q.status === 'salje' ? 'Šaljem ' + Math.round((q.napredak || 0) * 100) + ' %' : naMrezi() ? 'Čeka na slanje' : 'Spremljeno na mobitel · čeka internet') + (q.velicina ? ' · ' + mb(q.velicina) : '') + '</span>' +
    '<div class="bar"><i style="width:' + Math.round((q.napredak || 0) * 100) + '%"></i></div>';
  return '<li>' + th + '<span class="ime">' + esc(q.naziv || q.ime) + '<br>' + st + '</span></li>';
}

function ponovi(id) {
  ZP.redSvi().then(function (svi) {
    var q = svi.filter(function (x) { return x.id === id; })[0];
    if (!q) return;
    q.status = 'ceka'; q.greska = ''; q.pokusaja = 0;
    return ZP.redSpremi(q).then(function () { ZP.obavijesti(q); ZP.pokreni(); });
  });
}
function makniIzReda(id) {
  if (!confirm('Maknuti ovu stavku s mobitela? Neće se poslati.')) return;
  ZP.redObrisi(id).then(function () { ZP.obavijesti(); });
}
function obrisiDatoteku(t, id, ime) {
  if (!naMrezi()) { toast('Brisanje s Drivea moguće je samo uz internet.'); return; }
  if (!confirm('Obrisati „' + ime + '”? Datoteka ide u smeće na Driveu.')) return;
  ZP.api('obrisi', id).then(function () {
    if (S.otisci) otisciPostavi(S.otisci.filter(function (r) { return r[0] !== id; }), S.otisciVrijeme);
    return ZP.mapaTermina(t);
  }).then(function (m) { return ZP.api('stanjeMape', m.folderId, t); })
    .then(function (st) { return ZP.kesSpremi('stanje_' + t.kljuc, st); }).then(function () { toast('Obrisano.'); crtajTermin(t); }).catch(greska);
}

function akcijaTermina(t, akc) {
  var p = akc.split('-'), kamera = p[1] === 'k';
  if (p[0] === 'foto') odaberi('image/*', kamera, !kamera, function (f) { primiFotografije(t, f); });
  if (p[0] === 'video') odaberi('video/*', kamera, false, function (f) { primiVideo(t, f); });
  if (p[0] === 'lista') odaberi(kamera ? 'image/*' : 'image/*,application/pdf', kamera, !kamera, function (f) { primiListe(t, f); });
}
function primiFotografije(t, files) {
  files.forEach(function (f) {
    uObradu('Smanjujem fotografiju', function () {
      return provjeriPonovljenu(t, f, 'foto').then(function (pp) {
        if (!pp.dalje) { toast('Fotografija nije dodana: ' + (f.name || '')); return; }
        return Promise.all([thumbnail(f), smanjiFoto(f)]).then(function (r) {
        return ZP.uRed({ tip: 'datoteka', termin: t, vrsta: 'foto', ime: f.name || 'fotografija.jpg', blob: r[1].blob, mime: r[1].mime, ext: r[1].ext, velicina: r[1].blob.size, thumb: r[0], izvor: pp.izvor, otisak: pp.otisak });
        });
      });
    }).catch(function () { toast('Slika se ne može pročitati: ' + f.name); });
  });
}
function primiVideo(t, files) {
  files.forEach(function (f) {
    uObradu('Provjeravam i smanjujem video', function (napredak) {
      return provjeriPonovljenu(t, f, 'video').then(function (pp) {
        if (!pp.dalje) { toast('Video nije dodan: ' + (f.name || '')); return; }
        return smanjiVideo(f, napredak).then(function (v) {
          return ZP.uRed({ tip: 'datoteka', termin: t, vrsta: 'video', ime: f.name || 'video', blob: v.blob, mime: v.mime, ext: v.ext, velicina: v.blob.size, izvor: pp.izvor });
        });
      });
    }).catch(greska);
  });
}
/** Potpisna lista: fotografija se automatski obreže, izravna, pretvori u „sken” i spremi kao PDF – bez dodatnih koraka.
 *  Više slika odjednom (iz galerije) = jedan PDF s više stranica. */
function primiListe(t, files) {
  var slike = [], pdf = [];
  files.forEach(function (f) { (f.type === 'application/pdf' || /\.pdf$/i.test(f.name) ? pdf : slike).push(f); });
  pdf.forEach(function (f) { ZP.uRed({ tip: 'datoteka', termin: t, vrsta: 'potpisna', ime: f.name, blob: f, mime: 'application/pdf', ext: 'pdf', velicina: f.size }); });
  if (!slike.length) return;
  uObradu('Pretvaram potpisnu listu u PDF', function (napredak) {
    return autoSkenPdf(slike, napredak).then(function (r) {
      return ZP.uRed({ tip: 'datoteka', termin: t, vrsta: 'potpisna', ime: 'Potpisna lista (PDF, ' + slike.length + ' str.)', blob: r.blob, mime: 'application/pdf', ext: 'pdf', velicina: r.blob.size, thumb: r.thumb });
    });
  }).then(function () { toast('Potpisna lista spremljena kao PDF.', 3000); }).catch(greska);
}
function autoSkenPdf(slike, napredak) {
  var stranice = [], thumb = '';
  var i = 0;
  var sljedeca = function () {
    if (i >= slike.length) return Promise.resolve();
    var f = slike[i];
    return createImageBitmap(f, { imageOrientation: 'from-image' }).then(function (bmp) {
      var k = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
      var c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      if (bmp.close) bmp.close();
      return new Promise(function (r) { setTimeout(r, 20); }).then(function () {
        var ravna = izravnaj(c, nadjiKutove(c));
        var sken = obradi(ravna, 'sken');
        if (!thumb) { var tc = document.createElement('canvas'), kk = 120 / sken.height; tc.width = Math.round(sken.width * kk); tc.height = 120; tc.getContext('2d').drawImage(sken, 0, 0, tc.width, tc.height); thumb = tc.toDataURL('image/jpeg', .7); }
        return new Promise(function (res) { sken.toBlob(function (bl) { bl.arrayBuffer().then(function (ab) { res({ jpeg: new Uint8Array(ab), w: sken.width, h: sken.height }); }); }, 'image/jpeg', .78); });
      });
    }).then(function (st) { stranice.push(st); i++; napredak(i / slike.length); return sljedeca(); });
  };
  return sljedeca().then(function () { return { blob: napraviPdf(stranice), thumb: thumb }; });
}

/* ═══ GLASOVNI UNOS (diktiranje na hrvatskom; bez mreže – snimka glasa) ═══ */
var Prepoznavanje = window.SpeechRecognition || window.webkitSpeechRecognition;
S.glas = null; S.snimke = {};
function gumbMic(cilj, snimkaDopustena) {
  return '<button class="mic" type="button" data-mic="' + cilj + '"' + (snimkaDopustena ? ' data-snimka="1"' : '') + ' aria-label="Diktiraj">' + I.mic + '</button>';
}
function vezivoMic() {
  $$('[data-mic]').forEach(function (b) { b.onclick = function () { mikrofon(b); }; });
}
function mikrofon(b) {
  var cilj = $('#' + b.getAttribute('data-mic'));
  if (S.glas) { var g = S.glas; S.glas = null; try { g.stop(); } catch (e) {} return; }
  if (Prepoznavanje && naMrezi()) {
    var r = new Prepoznavanje();
    r.lang = 'hr-HR'; r.continuous = true; r.interimResults = true;
    var pocetno = cilj.value ? cilj.value.replace(/\s*$/, ' ') : '';
    var konacno = '';
    r.onresult = function (e) {
      var privremeno = '';
      for (var i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) konacno += e.results[i][0].transcript + ' ';
        else privremeno += e.results[i][0].transcript;
      }
      cilj.value = (pocetno + konacno + privremeno).replace(/\s+/g, ' ').replace(/^\s/, '');
      cilj.dispatchEvent(new Event('input', { bubbles: true }));
    };
    r.onerror = function (e) { if (e.error !== 'no-speech' && e.error !== 'aborted') toast('Diktiranje: ' + e.error); };
    r.onend = function () { b.classList.remove('slusa'); b.innerHTML = I.mic; if (S.glas === r) S.glas = null; cilj.dispatchEvent(new Event('change', { bubbles: true })); };
    S.glas = r; b.classList.add('slusa'); b.innerHTML = I.stop;
    try { r.start(); } catch (e) { S.glas = null; b.classList.remove('slusa'); toast('Diktiranje se ne može pokrenuti.'); }
    return;
  }
  if (!b.getAttribute('data-snimka')) { toast(Prepoznavanje ? 'Diktiranje radi samo uz internet – upišite tekst tipkovnicom (ili mikrofonom na tipkovnici).' : 'Ovaj preglednik ne podržava diktiranje – koristite mikrofon na tipkovnici.', 5000); return; }
  // bez mreže: snimi glasovnu bilješku koja se prilaže uz zapis
  if (!navigator.mediaDevices || !window.MediaRecorder) { toast('Snimanje glasa nije podržano.'); return; }
  navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
    var rec = new MediaRecorder(stream), dijelovi = [];
    rec.ondataavailable = function (e) { if (e.data.size) dijelovi.push(e.data); };
    rec.onstop = function () {
      stream.getTracks().forEach(function (tr) { tr.stop(); });
      b.classList.remove('slusa'); b.innerHTML = I.mic;
      var mime = rec.mimeType || 'audio/webm';
      S.snimke[b.getAttribute('data-mic')] = new Blob(dijelovi, { type: mime });
      toast('Glasovna bilješka snimljena – priložit će se uz zapis.', 4000);
      cilj.dispatchEvent(new Event('change', { bubbles: true }));
    };
    S.glas = rec; b.classList.add('slusa'); b.innerHTML = I.stop; rec.start();
    toast('Nema interneta: snimam glasovnu bilješku. Dodirnite ponovno za kraj.', 3500);
  }).catch(function () { toast('Mikrofon nije dopušten.'); });
}

/* ═══ KOMUNIKACIJA I VIDLJIVOST – OBVEZE (prijavni obrazac SF.3.4.08.06.0096 + Upute za prijavitelje 2.10. i mjerljivi ishod 5) ═══ */
/* Početak provedbe dolazi iz tablice (list Postavke, POCETAK_PROJEKTA) – vidi ucitajProjekt(). */
var PROJEKT = { pocetak: '2026-05-25', mjeseci: 33 };
var PARTNERI = [
  { id: 'usuh', naziv: 'Matica umirovljenika Hrvatske (prijavitelj)', re: /matic|\bmuh\b|zajedno za bolje|zzbs/ },
  { id: 'dub', naziv: 'Dom za starije osobe Dubrava (partner)', re: /dubrav/ }
];
/* Mjerljivi ishod 5 – „Broj provedenih aktivnosti radi promocije projekta” (ispunjen tek kad su ispunjene SVE stavke). */
var ISHOD5 = [
  { kat: 'web_esf', kratko: 'ESF+ web', naziv: 'Objava o potpori ESF+ na webu prijavitelja i partnera', godisnje: 1, dokazi: 'poveznica + snimka zaslona' },
  { kat: 'vanjsko', kratko: 'Jumbo', naziv: 'Jumbo plakat / city light – vizualno različiti oglasi', godisnje: 3, dokazi: 'fotografije + račun dobavljača i specifikacija' },
  { kat: 'video', kratko: 'Video', naziv: 'Promotivni video na webu i društvenim mrežama', godisnje: 12, dokazi: 'poveznica + snimka zaslona za SVAKI video' },
  { kat: 'rollup', kratko: 'Roll-up', naziv: 'Roll-up banner o projektu', projekt: 1, dokazi: 'fotografija postavljenog bannera + račun' },
  { kat: 'plakati', kratko: 'Plakati', naziv: 'Promotivni plakati, najmanje A2', godisnje: 50, komadi: true, dokazi: 'fotografije postavljenih plakata + račun' }
];
var DOKAZI = { web_esf: ['poveznica', 'snimka'], video: ['poveznica', 'snimka'], drustvene: ['poveznica', 'snimka'], web: ['poveznica', 'snimka'],
  mediji: ['poveznica', 'snimka'], vanjsko: ['foto', 'racun'], rollup: ['foto', 'racun'], plakati: ['foto', 'racun'], letci: ['foto'],
  dogadjanja: ['foto'], sastanak: ['datoteka'] };
var DOKAZ_NAZIV = { poveznica: 'poveznica na objavu', snimka: 'snimka zaslona', foto: 'fotografija', racun: 'račun dobavljača', datoteka: 'zapisnik / potpisna lista' };
var IZJAVA_EU = 'Izneseni stavovi i mišljenja samo su autorova i ne odražavaju nužno službena stajališta Europske unije ili Europske komisije. Ni Europska unija ni Europska komisija ne mogu se smatrati odgovornima za njih.';

function pgGranice(g) {
  var p = odYmd(PROJEKT.pocetak);
  return { od: ymd(new Date(p.getFullYear() + g - 1, p.getMonth(), p.getDate())), do: ymd(new Date(p.getFullYear() + g, p.getMonth(), p.getDate() - 1)) };
}
function projGodina(s) { for (var g = 1; g <= 3; g++) if (s <= pgGranice(g).do) return g; return 3; }
function partnerOd(org) { var o = norm(org); var p = PARTNERI.filter(function (x) { return x.re.test(o); })[0]; return p ? p.id : ''; }
function dokaziZapisa(z) {
  var r = { foto: 0, racun: 0, poveznica: z.poveznica ? 1 : 0 };
  if (z.dokazi) String(z.dokazi).split(';').forEach(function (p) { var kv = p.split(':'); if (kv[0] in r) r[kv[0]] = Number(kv[1]) || 0; });
  else r.foto = Number(z.datoteka) || 0;
  if (z.poveznica) r.poveznica = 1;
  return r;
}
/** Što nedostaje pojedinom zapisu (račun se provjerava po vrsti i projektnoj godini). */
/** Zapis koji je samo račun dobavljača (ne broji se kao plakat/oglas). */
function jeRacun(z) { var d = dokaziZapisa(z); return /^racun/.test(norm(z.naslov)) || (d.racun > 0 && !d.foto); }
function nedostajeZapisu(z) {
  var d = dokaziZapisa(z), f = [];
  if (jeRacun(z)) return f;
  (DOKAZI[z.kat] || []).forEach(function (t) {
    if (t === 'poveznica' && !d.poveznica) f.push(t);
    if ((t === 'snimka' || t === 'foto' || t === 'datoteka') && !d.foto) f.push(t);
  });
  return f;
}
function kvIzracun(zap, g) {
  var gr = pgGranice(g), danasS = danas();
  var uG = zap.filter(function (z) { return projGodina(z.datum || danasS) === g; });
  var od = odYmd(gr.od).getTime(), doo = odYmd(gr.do).getTime() + 864e5;
  var udio = Math.max(0, Math.min(1, (Date.now() - od) / (doo - od)));
  var ishod = ISHOD5.map(function (it) {
    var skup = it.projekt ? zap : uG;
    var ovi = skup.filter(function (z) { return z.kat === it.kat && !jeRacun(z); });
    var broj = ovi.reduce(function (s, z) { return s + (it.komadi ? (Number(z.brojKomada) || 1) : 1); }, 0);
    var cilj = it.projekt || it.godisnje;
    var ocek = it.projekt ? cilj : Math.ceil(cilj * udio);
    var racun = (DOKAZI[it.kat] || []).indexOf('racun') >= 0 ? skup.some(function (z) { return z.kat === it.kat && dokaziZapisa(z).racun > 0; }) : null;
    var st = broj >= cilj ? 'ok' : (g < projGodina(danasS) ? 'bad' : broj >= ocek ? 'gold' : 'warn');
    return { it: it, broj: broj, cilj: cilj, ocek: ocek, racun: racun, st: st };
  });
  var nedostaje = uG.map(function (z) { return { z: z, f: nedostajeZapisu(z) }; }).filter(function (x) { return x.f.length; });
  var partneri = PARTNERI.map(function (p) {
    var ovi = uG.filter(function (z) { return partnerOd(z.organizacija) === p.id && z.kat !== 'sastanak' && z.kat !== 'letci'; });
    return { p: p, broj: ovi.length, esf: ovi.some(function (z) { return z.kat === 'web_esf'; }), doseg: ovi.reduce(function (s, z) { return s + (Number(z.doseg) || 0); }, 0) };
  });
  var sast = uG.filter(function (z) { return z.kat === 'sastanak'; }).sort(function (a, b) { return b.datum.localeCompare(a.datum); });
  var sviUsuh = function (kat) { return zap.some(function (z) { return z.kat === kat && partnerOd(z.organizacija) === 'usuh'; }); };
  var obveze = [
    { t: 'Kratki opis projekta (ciljevi, rezultati, potpora EU) na službenoj web stranici korisnika', ok: sviUsuh('web_esf') || sviUsuh('web') },
    { t: 'Isti kratki opis na društvenim mrežama korisnika', ok: zap.some(function (z) { return z.kat === 'drustvene' && (partnerOd(z.organizacija) === 'usuh' || !z.organizacija); }) },
    { t: 'Izjava o potpori EU (amblem + „Sufinancira Europska unija”) na svim dokumentima i materijalima za javnost i sudionike', ok: true, auto: 'PDF-ovi iz aplikacije imaju traku i izjavu automatski' },
    { t: 'Najmanje jedan tiskani plakat (min. A3) s informacijama o projektu na mjestu jasno vidljivom javnosti', ok: zap.some(function (z) { return z.kat === 'plakati'; }) },
    { t: 'Materijali za komunikaciju i vidljivost dostupni na zahtjev UT-u i tijelima EU (besplatna, neisključiva licenca EU)', ok: true, auto: 'sve se čuva u 2. Vidljivost na Driveu' }
  ];
  return { g: g, gr: gr, udio: udio, uG: uG, ishod: ishod, nedostaje: nedostaje, partneri: partneri, sast: sast, obveze: obveze };
}

function kvPregled(g) {
  S.naPromjenuReda = null; S.osvjezi = null; S.vid = null;
  g = g || S.kvG || projGodina(danas()); S.kvG = g;
  $('#app').innerHTML = '<button class="btn link back" id="natrag">' + I.lijevo + 'Natrag</button><h2>Obveze komunikacije i vidljivosti</h2>' +
    '<p class="muted small">Prema prijavnom obrascu (aktivnost KV, mjeseci 1–' + PROJEKT.mjeseci + ', Grad Zagreb, 67 aktivnosti) i Uputama za prijavitelje (2.10. Komunikacija i vidljivost, mjerljivi ishod 5).</p>' +
    '<div class="mjesec"><button class="iconbtn" id="gPrev" aria-label="Prethodna projektna godina">' + I.lijevo + '</button><b>' + g + '. projektna godina</b>' +
    '<button class="iconbtn" id="gNext" aria-label="Sljedeća projektna godina">' + I.desno + '</button></div><div id="kvSad"><div class="spinner"></div></div>';
  $('#natrag').onclick = pocetnaVidljivost;
  $('#gPrev').onclick = function () { if (g > 1) kvPregled(g - 1); };
  $('#gNext').onclick = function () { if (g < 3) kvPregled(g + 1); };
  var crtaj = function (zap, gr) {
    if (!$('#kvSad')) return;
    $('#kvSad').innerHTML = (gr ? '<div class="obavijest warn">' + esc(gr) + '</div>' : '') + kvHtml(zap ? kvIzracun(zap, g) : null, g);
    $$('#kvSad [data-kvnovi]').forEach(function (b) { b.onclick = function () { noviVidljivost({ kategorija: b.getAttribute('data-kvnovi') }); }; });
    $$('#kvSad [data-kvracun]').forEach(function (b) { b.onclick = function () { noviVidljivost({ kategorija: b.getAttribute('data-kvracun'), naslov: 'Račun dobavljača', racun: true }); }; });
    $$('#kvSad [data-kvpopis]').forEach(function (b) { b.onclick = function () { popisVidljivosti(b.getAttribute('data-kvpopis'), 0); }; });
    if ($('#kvKopiraj')) $('#kvKopiraj').onclick = function () {
      (navigator.clipboard ? navigator.clipboard.writeText(IZJAVA_EU) : Promise.reject()).then(function () { toast('Izjava kopirana.'); }, function () { toast('Označite tekst i kopirajte ručno.'); });
    };
  };
  sKesom('kv_zapisi', 'kvZapisi', [], true).then(function (zap) { crtaj(zap); }).catch(function (e) {
    crtaj(null, /Nepoznata akcija/.test(e.message) ? 'Brojke će se prikazati kad se objavi nova verzija API-ja (Apps Script).' : e.message);
  });
}

function kvHtml(R, g) {
  var gr = pgGranice(g), h = [];
  var ln = function (st, t) { return '<span class="chip ' + st + '">' + t + '</span>'; };
  var mjOst = Math.max(0, Math.round((odYmd(pgGranice(3).do) - new Date()) / (30.44 * 864e5)));
  h.push('<div class="card"><h3>Razdoblje</h3><p>' + esc(lijepDatum(gr.od)) + ' – ' + esc(lijepDatum(gr.do)) + '</p>' +
    (R ? '<div class="bar"><i style="width:' + Math.round(R.udio * 100) + '%"></i></div><p class="muted small">Prošlo ' + Math.round(R.udio * 100) + ' % projektne godine · do kraja projekta oko ' + mjOst + ' mj.</p>' : '') +
    '<p class="muted small">Ciljevi se broje po projektnoj godini. Ako projekt ne traje pune godine, cilj se računa razmjerno i zaokružuje na sljedeći cijeli broj.</p></div>');

  // Mjerljivi ishod 5
  var isp = R ? R.ishod.filter(function (x) { return x.st === 'ok'; }).length : 0;
  h.push('<div class="card"><h3>Mjerljivi ishod 5 · promocija projekta' + (R ? ' ' + ln(isp === ISHOD5.length ? 'ok' : 'warn', isp + ' / ' + ISHOD5.length) : '') + '</h3>' +
    '<p class="muted small">Ishod je ispunjen tek kad su ispunjene SVE stavke.</p>' + ISHOD5.map(function (it, i) {
      var x = R ? R.ishod[i] : null, cilj = it.projekt || it.godisnje;
      var post = x ? Math.min(100, Math.round(x.broj / cilj * 100)) : 0;
      var status = !x ? '' : x.st === 'ok' ? ln('ok', 'Ispunjeno') : x.st === 'gold' ? ln('gold', 'U roku') : x.st === 'bad' ? ln('bad', 'Nije ispunjeno') : ln('warn', 'Kasni: do danas ' + x.ocek);
      return '<div class="cilj"><span><b>' + esc(it.naziv) + '</b><br><span class="muted small">Cilj: ' + cilj + (it.projekt ? ' po projektu' : ' godišnje') + (it.komadi ? ' kom.' : '') + ' · Dokaz: ' + esc(it.dokazi) + '</span></span>' +
        '<b>' + (x ? x.broj : '–') + ' / ' + cilj + '</b>' + (x ? '<div class="bar" style="grid-column:1/3"><i style="width:' + post + '%"></i></div>' : '') +
        '<div class="chips" style="grid-column:1/3">' + status + (x && x.racun === false ? ln('bad', 'Nema računa') : x && x.racun ? ln('ok', 'Račun ✓') : '') +
        '<button class="chip gold" type="button" data-kvnovi="' + it.kat + '">+ Dodaj</button>' +
        (x && x.racun === false ? '<button class="chip" type="button" data-kvracun="' + it.kat + '">+ Račun</button>' : '') +
        '<button class="chip" type="button" data-kvpopis="' + it.kat + '">Datoteke</button></div></div>';
    }).join('') + '</div>');

  // Dokazna dokumentacija
  if (R) h.push('<div class="card"><h3>Dokazna dokumentacija ' + ln(R.nedostaje.length ? 'warn' : 'ok', R.nedostaje.length ? 'nedostaje ' + R.nedostaje.length : 'potpuna') + '</h3>' +
    (R.nedostaje.length ? '<ul class="popis">' + R.nedostaje.slice(0, 40).map(function (x) {
      var k = KATEGORIJE.filter(function (q) { return q.id === x.z.kat; })[0];
      return '<li><span class="ime"><b>' + esc(kratkiDatum(x.z.datum)) + '</b> ' + esc((k ? k.naziv : '') + ' · ' + [x.z.organizacija, x.z.naslov].filter(Boolean).join(' · ')) +
        '<br><span class="muted small">Nedostaje: ' + esc(x.f.map(function (t) { return DOKAZ_NAZIV[t]; }).join(', ')) + '</span></span></li>';
    }).join('') + '</ul><p class="muted small">Upute: za objave i video – poveznica i snimka zaslona; za plakate, jumbo i roll-up – fotografije i račun s specifikacijom. Uvažavaju se i jednakovrijedni dokazi.</p>'
      : '<p class="muted">Svi zapisi ove projektne godine imaju potrebne dokaze.</p>') + '</div>');

  // Partneri
  if (R) h.push('<div class="card"><h3>Prijavitelj i partneri · objava barem jednom godišnje</h3>' + R.partneri.map(function (x) {
    return '<div class="cilj"><span>' + esc(x.p.naziv) + (x.doseg ? '<br><span class="muted small">Doseg: ' + x.doseg + '</span>' : '') + '</span><b>' + x.broj + '</b>' +
      '<div class="chips" style="grid-column:1/3">' + ln(x.broj ? 'ok' : 'bad', x.broj ? 'Objavio' : 'Nema objave') + ln(x.esf ? 'ok' : 'warn', x.esf ? 'ESF+ web ✓' : 'ESF+ web objava') + '</div></div>';
  }).join('') + '<p class="muted small">Prijavni obrazac: partneri koriste dostavljene vizuale, objavljuju informacije o projektu barem jednom godišnje, dokumentiraju aktivnosti i izvještavaju o dosegu. Organizacija se prepoznaje iz polja „Gdje / kod koga”.</p></div>');

  // Kvartalni sastanci
  if (R) h.push('<div class="card"><h3>Sastanci koordinacije komunikacije ' + ln(R.sast.length ? 'ok' : '', String(R.sast.length)) + '</h3>' +
    '<p class="muted small">Koordinacija komunikacijskih aktivnosti MUH-a i Doma Dubrava (nije brojčani cilj PO-a). Dokaz: zapisnik i potpisna lista.' +
    (R.sast.length ? ' Zadnji: ' + esc(lijepDatum(R.sast[0].datum)) + '.' : '') + '</p><div class="chips"><button class="chip gold" type="button" data-kvnovi="sastanak">+ Upiši sastanak</button></div></div>');

  // Obveze čl. 50.
  h.push('<div class="card"><h3>Obveze korisnika (Upute 2.10., čl. 50. Uredbe (EU) 2021/1060)</h3><ul class="popis">' + (R ? R.obveze : [
    { t: 'Kratki opis projekta na web stranici korisnika' }, { t: 'Isti opis na društvenim mrežama korisnika' }, { t: 'Izjava o potpori EU na svim dokumentima i materijalima' },
    { t: 'Najmanje jedan plakat min. A3 na javno vidljivom mjestu' }, { t: 'Materijali dostupni na zahtjev UT-u i tijelima EU' }]).map(function (o) {
    return '<li><span class="ime">' + (R ? (o.ok ? '✅ ' : '⚠️ ') : '') + esc(o.t) + (o.auto ? '<br><span class="muted small">' + esc(o.auto) + '</span>' : '') + '</span></li>';
  }).join('') + '</ul><div class="obavijest warn">Ako se obveze komunikacije i vidljivosti ne poštuju, primjenjuje se financijska korekcija do 3 % potpore.</div></div>');

  // Obvezni elementi
  h.push('<div class="card"><h3>Na svakom materijalu (plakat, letak, objava, video, dokument)</h3><img src="traka.png" alt="Traka s logotipima" style="width:100%;height:auto;margin:6px 0">' +
    '<p class="small">' + esc(IZJAVA_EU) + '</p><div class="btnrow one"><button class="btn ghost" id="kvKopiraj">Kopiraj izjavu</button></div>' +
    '<p class="muted small">Redoslijed trake: ESF+ Učinkoviti ljudski potencijali · Nacionalna zaklada za razvoj civilnoga društva · Vlada RH Ured za udruge · Sufinancira Europska unija. ESF+ logotip prema Knjizi grafičkih standarda (esf.hr).</p></div>');

  // Spremanje
  h.push('<div class="card"><h3>Gdje se sprema</h3><p class="small">Drive › Zajedno za bolje sutra – provedba › <b>2. Vidljivost</b> › mapa vrste. Naziv se slaže sam i počinje danom objave:<br>' +
    '<b>2026-12-01_FB_Matica_umirovljenika_Hrvatske_Poziv_na_radionice_01.jpg</b><br>račun: <b>…_Račun_dobavljača_Racun_01.pdf</b>, zapis: <b>…_zapis.pdf</b>. Evidencija je u tablici, list „Vidljivost”.</p></div>');
  return h.join('');
}

/* ═══ 5. HODOGRAM I POKAZATELJI ═════════════════════════════════════ */
/* Hodogram iz Projektne tablice (list „Hodogram”, prema prijavnom obrascu): [naziv, {mjesec: oznaka}] */
var HODOGRAM = [["A1 AKTIVNOSTI EDUKACIJE OCD-a ZA PROVEDBU PROGRAMA AKTIVNOG STARENJA", {}], ["A1.0 Odabir 5 zaposlenika/volontera MUH-a i organizacija izobrazbi", {"1": "X"}], ["A1.1–A1.7 Izobrazbe (audio priče, UI, psihologija starenja, komunikacija, mentalna vitalnost, samoregulacija, horizontalna pitanja) – 7 izobrazbi", {"1": "X", "2": "X", "3": "X", "4": "X", "5": "X", "6": "X", "7": "X", "8": "X", "9": "X", "10": "X", "11": "X", "12": "X"}], ["A2 PROGRAM AKTIVNOG STARENJA", {}], ["A2.0 Javni poziv, prijave sudionika, provjera ciljne skupine", {"1": "X", "2": "X", "3": "X", "4": "X", "5": "X", "6": "X", "7": "X", "8": "X", "9": "X", "10": "X", "11": "X", "12": "X", "13": "X", "14": "X", "15": "X", "16": "X", "17": "X", "18": "X", "19": "X", "20": "X", "21": "X", "22": "X", "23": "X", "24": "X", "25": "X", "26": "X", "27": "X", "28": "X", "29": "X", "30": "X", "31": "X", "32": "X", "33": "X"}], ["A2.1 Informatička pismenost – početni, napredni, pametni uređaji (190/god.)", {"1": "16", "2": "16", "3": "16", "4": "16", "5": "16", "6": "16", "7": "16", "8": "16", "9": "16", "10": "16", "11": "16", "12": "16", "13": "16", "14": "16", "15": "16", "16": "16", "17": "16", "18": "16", "19": "16", "20": "16", "21": "16", "22": "16", "23": "16", "24": "16", "25": "16", "26": "16", "27": "16", "28": "16", "29": "16", "30": "16", "31": "16", "32": "16", "33": "16"}], ["A2.2.1 Nordijsko hodanje, sportsko-rekreativne radionice, grupne vježbe (368/god.)", {"1": "31", "2": "31", "3": "31", "4": "31", "5": "31", "6": "31", "7": "31", "8": "31", "9": "31", "10": "31", "11": "31", "12": "31", "13": "31", "14": "31", "15": "31", "16": "31", "17": "31", "18": "31", "19": "31", "20": "31", "21": "31", "22": "31", "23": "31", "24": "31", "25": "31", "26": "31", "27": "31", "28": "31", "29": "31", "30": "31", "31": "31", "32": "31", "33": "31"}], ["A2.2.2 Kreativne radionice (48/god.) i jednodnevni izlet (1/god.)", {"1": "4", "2": "4", "3": "4", "4": "4", "5": "4", "6": "4", "7": "4", "8": "4", "9": "4", "10": "4", "11": "4", "12": "4", "13": "4", "14": "4", "15": "4", "16": "4", "17": "4", "18": "4", "19": "4", "20": "4", "21": "4", "22": "4", "23": "4", "24": "4", "25": "4", "26": "4", "27": "4", "28": "4", "29": "4", "30": "4", "31": "4", "32": "4", "33": "4"}], ["A2.2.3 Javno-zdravstvene manifestacije (4/god.)", {"3": "1", "6": "1", "9": "1", "12": "1", "15": "1", "18": "1", "21": "1", "24": "1", "27": "1", "30": "1", "33": "1"}], ["A6 INDIVIDUALNA STRUČNA (PRAVNA) SAVJETOVANJA", {}], ["A6.1 Individualna pravna savjetovanja (135/god.)", {"2": "11", "3": "11", "4": "11", "5": "11", "6": "11", "7": "11", "8": "11", "9": "11", "10": "11", "11": "11", "12": "11", "13": "11", "14": "11", "15": "11", "16": "11", "17": "11", "18": "11", "19": "11", "20": "11", "21": "11", "22": "11", "23": "11", "24": "11", "25": "11", "26": "11", "27": "11", "28": "11", "29": "11", "30": "11", "31": "11", "32": "11", "33": "11"}], ["A7 INFORMIRANJE STARIJIH OSOBA – INFO KUTAK (MUH i Dom Dubrava)", {}], ["A7.1 Informiranja putem info kutka (135/god.), upitnici korisnika", {"2": "11", "3": "11", "4": "11", "5": "11", "6": "11", "7": "11", "8": "11", "9": "11", "10": "11", "11": "11", "12": "11", "13": "11", "14": "11", "15": "11", "16": "11", "17": "11", "18": "11", "19": "11", "20": "11", "21": "11", "22": "11", "23": "11", "24": "11", "25": "11", "26": "11", "27": "11", "28": "11", "29": "11", "30": "11", "31": "11", "32": "11", "33": "11"}], ["KOMUNIKACIJA I VIDLJIVOST", {}], ["KV.1 Objava o potpori ESF+ na webu prijavitelja i partnera", {"1": "1", "13": "1", "25": "1"}], ["KV.2 Jumbo plakat / city light – 3 različita oglasa godišnje", {"2": "3", "14": "3", "26": "3"}], ["KV.3 Promotivni video – 12 godišnje", {"1": "1", "2": "1", "3": "1", "4": "1", "5": "1", "6": "1", "7": "1", "8": "1", "9": "1", "10": "1", "11": "1", "12": "1", "13": "1", "14": "1", "15": "1", "16": "1", "17": "1", "18": "1", "19": "1", "20": "1", "21": "1", "22": "1", "23": "1", "24": "1", "25": "1", "26": "1", "27": "1", "28": "1", "29": "1", "30": "1", "31": "1", "32": "1", "33": "1"}], ["KV.4 Roll-up banner", {"1": "1"}], ["KV.5 Promotivni plakati min. A2 – 50 godišnje", {"2": "50", "14": "50", "26": "50"}], ["KV.6 PR članci (8/god.), tisak (2/god.), letci (5000/god.)", {"1": "X", "2": "X", "3": "X", "4": "X", "5": "X", "6": "X", "7": "X", "8": "X", "9": "X", "10": "X", "11": "X", "12": "X", "13": "X", "14": "X", "15": "X", "16": "X", "17": "X", "18": "X", "19": "X", "20": "X", "21": "X", "22": "X", "23": "X", "24": "X", "25": "X", "26": "X", "27": "X", "28": "X", "29": "X", "30": "X", "31": "X", "32": "X", "33": "X"}], ["KV.7 Mjesečni kalendar aktivnosti", {"1": "K", "2": "K", "3": "K", "4": "K", "5": "K", "6": "K", "7": "K", "8": "K", "9": "K", "10": "K", "11": "K", "12": "K", "13": "K", "14": "K", "15": "K", "16": "K", "17": "K", "18": "K", "19": "K", "20": "K", "21": "K", "22": "K", "23": "K", "24": "K", "25": "K", "26": "K", "27": "K", "28": "K", "29": "K", "30": "K", "31": "K", "32": "K", "33": "K"}], ["UPRAVLJANJE PROJEKTOM", {}], ["UP.1 Tjedni sastanci koordinatora", {"1": "X", "2": "X", "3": "X", "4": "X", "5": "X", "6": "X", "7": "X", "8": "X", "9": "X", "10": "X", "11": "X", "12": "X", "13": "X", "14": "X", "15": "X", "16": "X", "17": "X", "18": "X", "19": "X", "20": "X", "21": "X", "22": "X", "23": "X", "24": "X", "25": "X", "26": "X", "27": "X", "28": "X", "29": "X", "30": "X", "31": "X", "32": "X", "33": "X"}], ["UP.2 ZNS-ovi / zahtjevi za nadoknadu", {"3": "ZNS1", "6": "ZNS2", "9": "ZNS3", "12": "ZNS4", "15": "ZNS5", "18": "ZNS6", "21": "ZNS7", "24": "ZNS8", "27": "ZNS9", "30": "ZNS10", "33": "ZNS11"}], ["UP.3 Završno izvješće", {"33": "X"}]];
/* Napomena: plan po mjesecima izračunat je iz godišnjih ciljeva izmijenjenog PO-a (SF.3.4.08.06.0096). */
var POKAZATELJI = [
  { id: 'R1', naziv: 'SF.3.4.08.06-01 Broj OCD-a podržanih u okviru PDP-a', cilj: 1, dokaz: 'Ugovor o dodjeli bespovratnih sredstava' },
  { id: 'R2', naziv: 'SF.3.4.08.06-02 Broj starijih osoba i/ili umirovljenika uključenih u Program aktivnog starenja', cilj: 303, dokaz: 'Potpisne liste + dokumentacija o pripadnosti ciljnoj skupini (303 godišnje, 909 ukupno)' },
  { id: 'I1', naziv: 'Mjerljivi ishod · Provedene edukacije za provedbu PAS-a (A1)', cilj: 7, dokaz: 'Program izobrazbe, potpisne liste, potvrde o sudjelovanju', sifra: 'A.1' },
  { id: 'I2', naziv: 'Mjerljivi ishod · Održane aktivnosti Programa aktivnog starenja (A2) – 611 godišnje', cilj: 1833, dokaz: 'Fotografije, video, potpisne liste, mjesečni kalendar', sifra: 'A.2' },
  { id: 'I3', naziv: 'Mjerljivi ishod · Individualna pravna savjetovanja (A6) – 135 godišnje', cilj: 405, dokaz: 'Potpisna lista korisnika savjetovanja', sifra: 'A6', poOsobi: true },
  { id: 'I4', naziv: 'Mjerljivi ishod · Informiranja putem info kutka (A7) – 135 godišnje', cilj: 405, dokaz: 'Objava otvaranja info kutka, upitnici, potpisne liste, izvještaj', sifra: 'A7', poOsobi: true },
  { id: 'I5', naziv: 'Mjerljivi ishod · Aktivnosti promocije projekta (KV)', cilj: 67, dokaz: 'Poveznice, snimke zaslona, fotografije, računi' }
];
/** Skupina šifre: A.1.x → A1, A.2.x → A2, A6, A7, UP. */
function skupinaSifre(s) { s = String(s || ''); if (/^A\.?1/.test(s)) return 'A1'; if (/^A\.?2/.test(s)) return 'A2'; return s.split('.')[0]; }
function pmPocetak(n) { var p = odYmd(PROJEKT.pocetak); return new Date(p.getFullYear(), p.getMonth() + n - 1, p.getDate()); }
/** Projektni mjesec (1–N) za datum, od datuma početka provedbe. */
function projMjesec(s) {
  var p = odYmd(PROJEKT.pocetak), d = odYmd(s);
  return (d.getFullYear() - p.getFullYear()) * 12 + (d.getMonth() - p.getMonth()) + (d.getDate() >= p.getDate() ? 1 : 0);
}
function pmRaspon(n) {
  var od = pmPocetak(n), doo = pmPocetak(n + 1); doo.setDate(doo.getDate() - 1);
  return od.getDate() + '.' + (od.getMonth() + 1) + '.' + od.getFullYear() + '. – ' + doo.getDate() + '.' + (doo.getMonth() + 1) + '.' + doo.getFullYear() + '.';
}
function pmKratko(n) { var od = pmPocetak(n); return MJ[od.getMonth()].slice(0, 3) + ' ' + String(od.getFullYear()).slice(2); }
/** ZNS: razdoblja po 3 mjeseca od početka provedbe. */
function znsZaDatum(s) { var n = projMjesec(s); return n < 1 ? '' : 'ZNS' + (Math.floor((n - 1) / 3) + 1); }

/** Iz sirovih podataka složi sve brojke za Hodogram i Pregled. */
function pregledIzracun(P) {
  var dan = P.danas || danas();
  var T = {}; P.termini.forEach(function (t) { t.odrzan = t.d <= dan; T[t.k] = t; });
  var K = {}; P.korisnici.forEach(function (k) { K[k.id] = k; k.sud = []; });
  var vid = {}, sud = [];
  P.prijave.forEach(function (p) {
    var t = T[p[0]]; if (!t) return;
    var kl = p[0] + '|' + p[1]; if (vid[kl]) return; vid[kl] = 1;
    sud.push({ t: t, kid: p[1] });
    (t.polaznici = t.polaznici || []).push(p[1]);
    if (K[p[1]]) K[p[1]].sud.push(t);
  });
  P.korisnici.forEach(function (k) {
    k.sud.sort(function (a, b) { return a.d.localeCompare(b.d); });
    k.prvi = k.sud.length ? k.sud[0].d : '';
    k.znsIzr = k.prvi ? znsZaDatum(k.prvi) : '';
  });
  var odrzani = P.termini.filter(function (t) { return t.odrzan; });
  var poSifri = function (pref) { return odrzani.filter(function (t) { return String(t.s).indexOf(pref) === 0; }); };
  var sudPo = function (pref) { return sud.filter(function (x) { return x.t.odrzan && String(x.t.s).indexOf(pref) === 0; }); };
  var a2osobe = {}; sudPo('A.2').forEach(function (x) { a2osobe[x.kid] = 1; });
  var sveOsobe = {}; sud.forEach(function (x) { if (x.t.odrzan) sveOsobe[x.kid] = 1; });
  var kvBroj = (P.kv || []).filter(function (z) { return z.kat !== 'sastanak' && !/^ra[cč]un/i.test(z.n || ''); }).length;
  var pmDanas = Math.max(1, Math.min(PROJEKT.mjeseci, projMjesec(dan)));
  var udio = Math.min(1, pmDanas / PROJEKT.mjeseci);
  var vrijednost = {
    R1: 1, R2: Object.keys(a2osobe).length || Object.keys(sveOsobe).length,
    I1: poSifri('A.1').length, I2: poSifri('A.2').length, I3: sudPo('A6').length || poSifri('A6').length,
    I4: sudPo('A7').length || poSifri('A7').length, I5: kvBroj
  };
  // plan iz hodograma do danas (zbroj brojčanih oznaka po skupini)
  var planDo = function (pref, doMj) {
    var s = 0; HODOGRAM.forEach(function (r) {
      if (r[0].indexOf(pref + '.') !== 0) return;
      Object.keys(r[1]).forEach(function (m) { if (+m <= doMj && /^\d+$/.test(r[1][m])) s += +r[1][m]; });
    }); return s;
  };
  var pok = POKAZATELJI.map(function (p) {
    var v = vrijednost[p.id] || 0;
    var ocek = p.id === 'R1' ? 1 : p.id === 'I1' ? (pmDanas >= 3 ? 7 : Math.ceil(7 * pmDanas / 3)) : Math.ceil(p.cilj * udio);
    return { p: p, v: v, post: Math.round(v / p.cilj * 1000) / 10, ocek: ocek, uRoku: v >= ocek };
  });
  // ostvareno po projektnom mjesecu i skupini
  var ostv = {};
  odrzani.forEach(function (t) { var m = projMjesec(t.d), g = skupinaSifre(t.s); ostv[g + '|' + m] = (ostv[g + '|' + m] || 0) + 1; });
  return { P: P, T: T, K: K, sud: sud, odrzani: odrzani, pok: pok, pmDanas: pmDanas, ostv: ostv, planDo: planDo, dan: dan };
}
function ucitajPregled(svjeze) { return sKesom('pregled', 'pregled', [], svjeze).then(function (P) { S.pregled = pregledIzracun(P); return S.pregled; }); }
function pregledGreska(el, e) {
  el.innerHTML = '<div class="obavijest warn">' + esc(/Nepoznata akcija/.test(e.message) ? 'Brojke će se prikazati kad se objavi nova verzija API-ja (Apps Script).' : e.message) + '</div>';
}

function pocetnaHodogram() {
  S.naPromjenuReda = null;
  $('#app').innerHTML = '<div class="naslovTaba"><h2>Hodogram i pokazatelji</h2></div>' +
    '<p class="muted small">Prema aktivnostima i godišnjim ciljevima iz izmijenjenog prijavnog obrasca (SF.3.4.08.06.0096). Provedba traje ' + PROJEKT.mjeseci + ' mjeseca od ' + esc(lijepDatum(PROJEKT.pocetak)) + ' (list Postavke u tablici).</p>' +
    '<div id="hSad"><div class="spinner"></div></div>';
  var crtaj = function (R) {
    if (S.tab !== 'hodogram' || !$('#hSad')) return;
    var h = [], ln = function (st, t) { return '<span class="chip ' + st + '">' + t + '</span>'; };
    h.push('<div class="card"><h3>Sada: ' + R.pmDanas + '. mjesec provedbe</h3><p>' + esc(pmRaspon(R.pmDanas)) + '</p>' +
      '<div class="bar"><i style="width:' + Math.round(R.pmDanas / PROJEKT.mjeseci * 100) + '%"></i></div><p class="muted small">Prošlo ' + Math.round(R.pmDanas / PROJEKT.mjeseci * 100) + ' % trajanja projekta · ' + (PROJEKT.mjeseci - R.pmDanas) + ' mj. do kraja.</p></div>');
    // pokazatelji
    h.push('<div class="card"><h3>Postotak ostvarenosti pokazatelja</h3>' + R.pok.map(function (x) {
      var w = Math.min(100, x.post);
      return '<div class="cilj"><span><b>' + esc(x.p.naziv) + '</b><br><span class="muted small">Cilj: ' + x.p.cilj + ' · Očekivano do danas: ' + x.ocek + ' · Dokaz: ' + esc(x.p.dokaz) + '</span></span>' +
        '<b class="hPost">' + String(x.post).replace('.', ',') + ' %</b><div class="bar" style="grid-column:1/3"><i style="width:' + w + '%"></i></div>' +
        '<div class="chips" style="grid-column:1/3">' + ln('', x.v + ' / ' + x.p.cilj) + (x.v >= x.p.cilj ? ln('ok', 'Ostvareno') : x.uRoku ? ln('gold', 'U roku') : ln('warn', 'Ispod plana (−' + (x.ocek - x.v) + ')')) + '</div></div>';
    }).join('') + '<p class="muted small">Brojevi iz aplikacije: održani termini iz kalendara (do danas), sudionici s potpisnih lista / prijava (list „Prijave”), elementi vidljivosti (list „Vidljivost”, bez računa i sastanaka). A1 se broji samo ako su edukacije upisane u kalendar.</p></div>');
    // plan vs ostvareno po skupinama
    var skupine = [['A2', 'Program aktivnog starenja'], ['A6', 'Individualna pravna savjetovanja'], ['A7', 'Info kutak']];
    h.push('<div class="card"><h3>Plan iz hodograma i ostvareno do danas</h3>' + skupine.map(function (s) {
      var plan = R.planDo(s[0], R.pmDanas), ost = 0;
      for (var m = 1; m <= R.pmDanas; m++) ost += R.ostv[s[0] + '|' + m] || 0;
      var post = plan ? Math.round(ost / plan * 100) : 0;
      return '<div class="cilj"><span><b>' + s[0] + ' ' + esc(s[1]) + '</b><br><span class="muted small">Planirano termina do ' + R.pmDanas + '. mj.: ' + plan + ' · održano: ' + ost + '</span></span><b>' + post + ' %</b>' +
        '<div class="bar" style="grid-column:1/3"><i style="width:' + Math.min(100, post) + '%"></i></div></div>';
    }).join('') + '</div>');
    // gantt
    var mj = []; for (var i = 1; i <= PROJEKT.mjeseci; i++) mj.push(i);
    var redak = function (r) {
      var naziv = r[0], skup = !/^[A-Z]{1,2}\d?\.\d/.test(naziv) && !/^(KV|UP|HN)\.\d/.test(naziv);
      var g = (naziv.match(/^(A\d)/) || [])[1];
      var celije = mj.map(function (m) {
        var v = r[1][m], cls = (m === R.pmDanas ? ' sad' : '') + (m < R.pmDanas ? ' prosl' : '');
        if (skup) { var o = g ? R.ostv[g + '|' + m] : 0; return '<td class="g' + cls + '">' + (o ? '<span class="ostv">' + o + '</span>' : '') + '</td>'; }
        return '<td class="' + cls + (v ? ' on' : '') + '">' + (v ? esc(v === 'X' ? '' : v) : '') + '</td>';
      }).join('');
      return '<tr class="' + (skup ? 'grp' : '') + '"><th title="' + esc(naziv) + '">' + esc(naziv) + '</th>' + celije + '</tr>';
    };
    h.push('<div class="card"><h3>Hodogram aktivnosti (mjeseci 1–' + PROJEKT.mjeseci + ')</h3><p class="muted small">Zlatno = planirano (broj = planirani termini/sati/komadi), plavi broj u retku skupine = održani termini iz kalendara. Uokviren je tekući mjesec.</p>' +
      '<div class="hodWrap"><table class="hod"><thead><tr><th>Aktivnost / mjesec</th>' + mj.map(function (m) {
        return '<th class="' + (m === R.pmDanas ? 'sad' : '') + '" title="' + esc(pmRaspon(m)) + '">' + m + '<br><span>' + esc(pmKratko(m)) + '</span></th>';
      }).join('') + '</tr></thead><tbody>' + HODOGRAM.map(redak).join('') + '</tbody></table></div></div>');
    $('#hSad').innerHTML = h.join('');
    var w = $('.hodWrap'), sad = $('.hod thead th.sad'); if (w && sad) w.scrollLeft = Math.max(0, sad.offsetLeft - 260);
  };
  S.osvjezi = function () { if (S.pregled) crtaj(S.pregled); };
  ucitajPregled(true).then(crtaj).catch(function (e) { if ($('#hSad')) pregledGreska($('#hSad'), e); });
}

/* ═══ 6. PREGLED (dashboard) ════════════════════════════════════════ */
function pocetnaPregled() {
  S.naPromjenuReda = null;
  S.pgPrikaz = S.pgPrikaz || 'radionice'; S.pgZnsOtv = false;
  $('#app').innerHTML = '<div class="naslovTaba"><h2>Pregled evidencije</h2></div><div id="pgSad"><div class="spinner"></div></div>';
  ucitajPregled(true).then(function (R) { if (S.tab === 'pregled') pregledCrtaj(R); }).catch(function (e) { if ($('#pgSad')) pregledGreska($('#pgSad'), e); });
  S.osvjezi = function () { if (S.pregled && S.tab === 'pregled') pregledCrtaj(S.pregled); };
}
function znsPolazniciHtml(R) {
  var aktivni = R.P.korisnici.filter(function (k) { return k.sud.some(function (t) { return t.odrzan; }); });
  var zns = {}; aktivni.forEach(function (k) { var z = k.zns || k.znsIzr || '–'; zns[z] = (zns[z] || 0) + 1; });
  var h = '';
  h += '<div class="card"><h3>Polaznici po ZNS-u</h3><div class="chips">' + Object.keys(zns).sort(function (a, b) { return (parseInt(a.replace(/\D/g, '')) || 99) - (parseInt(b.replace(/\D/g, '')) || 99); }).map(function (z) {
    return '<span class="chip gold">' + esc(z) + ': ' + zns[z] + '</span>'; }).join('') + '</div><p class="muted small">' +
    (R.P.znsStupci && R.P.znsStupci.length ? 'Iz stupca „' + esc(R.P.znsStupci.join('”, „')) + '” lista Korisnici; gdje je prazno, ZNS je izračunat po prvom sudjelovanju.' :
      'ZNS je izračunat po datumu prvog sudjelovanja (razdoblja po 3 mjeseca od početka provedbe). Za stvarni upis koristite stupac „ZNS” u listu Korisnici.') + '</p></div>';
  return h;
}
/** Zaseban zaslon ZNS-ova: tekst za eKoheziju, ponovljene fotografije, zipovi. */
function pregledZns(R) {
  var el = $('#pgSad'); if (!el) return;
  el.innerHTML = '<div class="btnrow" style="margin-bottom:10px"><button type="button" class="btn ghost sm" id="pgNatrag">‹ Natrag na pregled</button></div>' +
    znsPolazniciHtml(R) + '<div class="card" id="pgEko"></div><div class="card" id="pgDupl"></div><div class="card" id="pgZip"></div>';
  $('#pgNatrag').onclick = function () { S.pgZnsOtv = false; pregledCrtaj(R); window.scrollTo(0, 0); };
  ekoCrtaj(R);
  otisciIzKesa().then(function () {
    dupliCrtaj(); zipCrtaj();
    if (naMrezi() && !S.otisciRadi && (!S.otisciVrijeme || Date.now() - S.otisciVrijeme > 6 * 3600000)) dupliPokreni(false);
  });
}
function pregledCrtaj(R) {
  var el = $('#pgSad'); if (!el) return;
  if (S.pgZnsOtv) return pregledZns(R);
  var aktivni = R.P.korisnici.filter(function (k) { return k.sud.some(function (t) { return t.odrzan; }); });
  var potpuno = R.odrzani.filter(function (t) { return /POTPUNO/i.test(t.st) && !/NEPOTPUNO/i.test(t.st); }).length;
  var sudOdr = R.sud.filter(function (x) { return x.t.odrzan; }).length;
  var zns = {}; aktivni.forEach(function (k) { var z = k.zns || k.znsIzr || '–'; zns[z] = (zns[z] || 0) + 1; });
  var kpi = function (br, t) { return '<div class="kpi"><b>' + br + '</b><span>' + t + '</span></div>'; };
  var h = '<div class="kpis">' + kpi(R.odrzani.length, 'održanih radionica / termina') + kpi(potpuno, 'potpuno dokumentiranih') +
    kpi(sudOdr, 'sudjelovanja (potpisi)') + kpi(aktivni.length, 'različitih polaznika') + kpi(R.P.korisnici.length, 'korisnika u bazi') + kpi(R.pmDanas + '/' + PROJEKT.mjeseci, 'mjesec provedbe') +
    '<button type="button" class="kpi kpiBtn" id="pgZnsBtn"><b>ZNS</b><span>polaznici po ZNS-u, tekst za eKoheziju, ponovljene fotografije, zipovi ›</span></button></div>';
  h += '<div class="seg" id="pgSeg">' + [['radionice', 'Radionice'], ['polaznici', 'Polaznici'], ['aktivnosti', 'Po aktivnosti'], ['mjeseci', 'Po mjesecu']].map(function (x) {
    return '<button type="button" data-pg="' + x[0] + '" class="' + (S.pgPrikaz === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>' +
    '<input type="search" id="pgTrazi" class="trazi" placeholder="Traži (ime, aktivnost, lokacija, datum, ZNS)…" value="' + esc(S.pgTrazi || '') + '"><div id="pgLista"></div>';
  el.innerHTML = h;
  $$('#pgSeg button').forEach(function (b) { b.onclick = function () { S.pgPrikaz = b.getAttribute('data-pg'); pregledCrtaj(R); }; });
  $('#pgTrazi').oninput = function () { S.pgTrazi = this.value; pregledLista(R); };
  pregledLista(R);
  $('#pgZnsBtn').onclick = function () { S.pgZnsOtv = true; pregledZns(R); window.scrollTo(0, 0); };
}
function pregledLista(R) {
  var el = $('#pgLista'), q = norm(S.pgTrazi || ''), v = S.pgPrikaz, h = '';
  var ime = function (id) { var k = R.K[id]; return k ? k.prezime + ' ' + k.ime : id; };
  var odg = function (s) { return !q || q.split(/\s+/).every(function (w) { return norm(s).indexOf(w) >= 0; }); };
  if (v === 'radionice') {
    var lista = R.odrzani.slice().reverse().filter(function (t) { return odg([t.d, kratkiDatum(t.d), t.s, t.a, t.l, t.m, znsZaDatum(t.d)].join(' ')); });
    h = '<ul class="popis pgL">' + lista.slice(0, 300).map(function (t) {
      var n = (t.polaznici || []).length;
      return '<li><details><summary><span class="ime"><b>' + esc(kratkiDatum(t.d) + t.d.slice(0, 4) + '. ' + (t.v || '')) + '</b> ' + esc(t.a) + '<br><span class="muted small">' + esc([t.s, t.l, t.m, znsZaDatum(t.d)].filter(Boolean).join(' · ')) + '</span></span>' +
        '<span class="chip ' + (n ? 'ok' : 'warn') + '">' + n + ' pol.</span>' + (t.st ? '<span class="chip ' + (/NEPOTPUNO/i.test(t.st) ? 'warn' : 'ok') + '">' + esc(t.st.toLowerCase()) + '</span>' : '<span class="chip">bez evidencije</span>') + '</summary>' +
        (n ? '<ol class="small">' + t.polaznici.map(ime).sort(function (a, b) { return a.localeCompare(b, 'hr'); }).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' : '<p class="muted small">Nema upisanih polaznika (potpisna lista nije obrađena).</p>') + '</details></li>';
    }).join('') + '</ul>' + (lista.length > 300 ? '<p class="muted small">Prikazano 300 od ' + lista.length + ' – suzite pretragu.</p>' : '');
    if (!lista.length) h = '<p class="prazno">Nema rezultata.</p>';
  } else if (v === 'polaznici') {
    var ko = R.P.korisnici.filter(function (k) { return odg([k.ime, k.prezime, k.naselje, k.id, k.zns, k.znsIzr].join(' ')); })
      .sort(function (a, b) { return b.sud.length - a.sud.length || (a.prezime + a.ime).localeCompare(b.prezime + b.ime, 'hr'); });
    h = '<ul class="popis pgL">' + ko.slice(0, 300).map(function (k) {
      return '<li><details><summary><span class="ime"><b>' + esc(k.prezime + ' ' + k.ime) + '</b><br><span class="muted small">' + esc([k.id, k.naselje, k.god ? 'god. ' + k.god : '', k.prvi ? 'prvi put ' + kratkiDatum(k.prvi) + k.prvi.slice(0, 4) + '.' : ''].filter(Boolean).join(' · ')) + '</span></span>' +
        '<span class="chip ' + (k.sud.length ? 'ok' : '') + '">' + k.sud.length + ' rad.</span>' + (k.zns ? '<span class="chip gold">' + esc(k.zns) + '</span>' : k.znsIzr ? '<span class="chip">' + esc(k.znsIzr) + ' (izr.)</span>' : '') + '</summary>' +
        (k.sud.length ? '<ul class="small">' + k.sud.map(function (t) { return '<li>' + esc(kratkiDatum(t.d) + t.d.slice(0, 4) + '. · ' + t.a + ' · ' + t.l + (t.odrzan ? '' : ' (najava)')) + '</li>'; }).join('') + '</ul>' : '<p class="muted small">Još nije sudjelovao/la.</p>') + '</details></li>';
    }).join('') + '</ul>' + (ko.length > 300 ? '<p class="muted small">Prikazano 300 od ' + ko.length + '.</p>' : '');
  } else if (v === 'aktivnosti') {
    var g = {};
    R.odrzani.forEach(function (t) { var k = t.s + '|' + t.a; var x = g[k] = g[k] || { s: t.s, a: t.a, n: 0, p: 0, lok: {}, osobe: {} }; x.n++; x.p += (t.polaznici || []).length; x.lok[t.l] = (x.lok[t.l] || 0) + 1; (t.polaznici || []).forEach(function (id) { x.osobe[id] = 1; }); });
    var arr = Object.keys(g).map(function (k) { return g[k]; }).filter(function (x) { return odg(x.s + ' ' + x.a + ' ' + Object.keys(x.lok).join(' ')); }).sort(function (a, b) { return a.s.localeCompare(b.s) || b.n - a.n; });
    h = '<div class="tabWrap"><table class="pgT"><thead><tr><th>Šifra</th><th>Aktivnost</th><th>Termina</th><th>Sudjelovanja</th><th>Osoba</th><th>Lokacije</th></tr></thead><tbody>' + arr.map(function (x) {
      return '<tr><td>' + esc(x.s) + '</td><td>' + esc(x.a) + '</td><td>' + x.n + '</td><td>' + x.p + '</td><td>' + Object.keys(x.osobe).length + '</td><td class="small">' + esc(Object.keys(x.lok).map(function (l) { return l + ' ' + x.lok[l]; }).join(', ')) + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  } else {
    var m = {};
    R.odrzani.forEach(function (t) { var k = projMjesec(t.d); var x = m[k] = m[k] || { n: 0, p: 0, o: {}, nove: 0 }; x.n++; x.p += (t.polaznici || []).length; (t.polaznici || []).forEach(function (id) { x.o[id] = 1; }); });
    R.P.korisnici.forEach(function (k) { if (k.prvi && k.prvi <= R.dan) { var x = m[projMjesec(k.prvi)]; if (x) x.nove++; } });
    var max = 1; Object.keys(m).forEach(function (k) { max = Math.max(max, m[k].n); });
    h = '<div class="tabWrap"><table class="pgT"><thead><tr><th>Mj.</th><th>Razdoblje</th><th>ZNS</th><th>Termina</th><th></th><th>Sudjelovanja</th><th>Osoba</th><th>Novih</th></tr></thead><tbody>' +
      Object.keys(m).sort(function (a, b) { return a - b; }).map(function (k) { var x = m[k], od = pmPocetak(+k);
        return '<tr><td>' + k + '.</td><td class="small">' + esc(pmRaspon(+k)) + '</td><td>' + esc(znsZaDatum(ymd(od))) + '</td><td>' + x.n + '</td><td style="min-width:90px"><div class="bar"><i style="width:' + Math.round(x.n / max * 100) + '%"></i></div></td><td>' + x.p + '</td><td>' + Object.keys(x.o).length + '</td><td>' + x.nove + '</td></tr>'; }).join('') +
      '</tbody></table></div><p class="muted small">ZNS stupac pokazuje u koji ZNS ulazi mjesec prema Planu ZNS (razdoblja po kalendarskim mjesecima).</p>';
  }
  el.innerHTML = h;
}

/* ═══ TEKST ZA eKOHEZIJU (zrcali tekstove iz ZNS-a po aktivnostima) ═══ */
function znsOdDo(n) {
  var od = pmPocetak(3 * n - 2), doo = pmPocetak(3 * n + 1); doo.setDate(doo.getDate() - 1);
  return { od: ymd(od), do: ymd(doo), tekst: od.getDate() + '.' + (od.getMonth() + 1) + '.' + od.getFullYear() + '. – ' + doo.getDate() + '.' + (doo.getMonth() + 1) + '.' + doo.getFullYear() + '.' };
}
/** Hrvatski oblik: 1 radionica, 2–4 radionice, 5+ radionica. */
function hrBr(n, a, b, c) { var d = n % 10, s = n % 100; return n + ' ' + (d === 1 && s !== 11 ? a : d >= 2 && d <= 4 && (s < 12 || s > 14) ? b : c); }
function hrGl(n, a, b, c) { var d = n % 10, s = n % 100; return d === 1 && s !== 11 ? a : d >= 2 && d <= 4 && (s < 12 || s > 14) ? b : c; }
function kD(s) { var d = odYmd(s); return d.getDate() + '.' + (d.getMonth() + 1) + '.'; }
/** Termin ulazi u izvješće samo ako ima evidenciju (potpisna lista / status u Provedbi). Uvezene zbirne liste info kutka (bez -R) ne broje se dvaput. */
function ekoTermini(R) {
  var ima = {}; R.odrzani.forEach(function (t) { if (/-R\d+/.test(t.k)) ima[t.s + '|' + t.d] = 1; });
  return R.odrzani.filter(function (t) {
    if (!(t.st || t.pl > 0 || (t.polaznici || []).length)) return false;
    if (/^H-/.test(t.k) && !/-R\d+/.test(t.k) && ima[t.s + '|' + t.d] && /^A[67]/.test(t.s)) return false;
    return true;
  });
}
function ekoIzracun(R, n) {
  var z = znsOdDo(n), sve = ekoTermini(R);
  var uZns = function (t) { return t.d >= z.od && t.d <= z.do; };
  var doKraja = function (t) { return t.d <= z.do; };
  var odg = function (re) { return function (t) { return re.test(String(t.s || '')); }; };
  var osobe = function (L) { var o = {}; L.forEach(function (t) { (t.polaznici || []).forEach(function (id) { o[id] = 1; }); }); return Object.keys(o).length; };
  var ciklusi = function (L, re) {
    var c = {}, prije = {};
    L.forEach(function (t) { var m = String(t.k).match(/-C(\d+)/); if (m) c[m[1]] = 1; });
    sve.filter(function (t) { return re.test(t.s) && t.d < z.od; }).forEach(function (t) { var m = String(t.k).match(/-C(\d+)/); if (m) prije[m[1]] = 1; });
    return Object.keys(c).map(Number).sort(function (a, b) { return a - b; }).map(function (x) { return { c: x, nast: !!prije[x] }; });
  };
  var poDat = function (a, b) { return (a.d + (a.v || '')).localeCompare(b.d + (b.v || '')); };
  var stavka = function (re) { var L = sve.filter(uZns).filter(odg(re)).sort(poDat); return { L: L, n: L.length, p: osobe(L), cik: ciklusi(L, re), uk: sve.filter(doKraja).filter(odg(re)).length }; };
  var bezEv = R.odrzani.filter(uZns).filter(function (t) { return sve.indexOf(t) < 0 && !(/^H-/.test(t.k)); }).length;
  var kv = (R.P.kv || []).filter(function (x) { return x.d >= z.od && x.d <= z.do && x.kat !== 'sastanak' && !/^ra[cč]un/i.test(x.n || ''); });
  var kvUk = (R.P.kv || []).filter(function (x) { return x.d <= z.do && x.kat !== 'sastanak' && !/^ra[cč]un/i.test(x.n || ''); }).length;
  return {
    n: n, z: z, bezEv: bezEv, kv: kv, kvUk: kvUk,
    A1: stavka(/^A\.?1/),
    a: stavka(/^A\.2\.1\.A$/), b: stavka(/^A\.2\.1\.B$/), c: stavka(/^A\.2\.1\.C$/),
    nh: stavka(/^A\.2\.2\.1\.A$/), sr: stavka(/^A\.2\.2\.1\.B$/), gv: stavka(/^A\.2\.2\.1\.C$/),
    iz: stavka(/^A\.2\.2\.A$/), kr: stavka(/^A\.2\.2\.B$/), jz: stavka(/^A\.2\.3/),
    A2: stavka(/^A\.?2/), A3: stavka(/^A\.?6/), A4: stavka(/^A\.?7/),
    up: (function () { var L = sve.filter(uZns).filter(odg(/^UP/)).sort(poDat); return { tj: L.filter(function (t) { return !/kvartal|partner/i.test(t.a); }), kv: L.filter(function (t) { return /kvartal|partner/i.test(t.a); }) }; })()
  };
}
function ekoRez(x, cik) {
  var t = 'U ovom izvještajnom razdoblju ' + hrGl(x.n, 'održana je ', 'održane su ', 'održano je ') + hrBr(x.n, 'radionica', 'radionice', 'radionica');
  if (cik && x.cik.length) {
    var nast = x.cik.filter(function (c) { return c.nast; }).map(function (c) { return c.c + '.'; });
    var nov = x.cik.filter(function (c) { return !c.nast; }).map(function (c) { return c.c + '.'; });
    var dio = [];
    if (nast.length) dio.push('nastavak ' + nast.join(' i ') + ' ciklusa');
    if (nov.length) dio.push(nov.length === 1 ? nov[0] + ' ciklus' : nov.slice(0, -1).join(', ') + ' i ' + nov[nov.length - 1] + ' ciklus');
    t += ' (' + dio.join(', ') + ')';
  }
  return t + ' s ukupno ' + (x.p ? hrBr(x.p, 'korisnikom', 'korisnika', 'korisnika') : '[X] korisnika') + '.';
}
/** Blokovi teksta po aktivnostima eKohezije (Aktivnost 1–6). */
function ekoBlokovi(E) {
  var B = [], upoz = [];
  var bezPol = [], nemaP = function (naziv, x) { if (x.n && !x.p) bezPol.push(naziv); };
  // A1
  var a1 = E.A1.n ? 'U cilju povećanja kapaciteta osoblja Matice umirovljenika Hrvatske kao OCD, odnosno unaprjeđenja znanja i vještina zaposlenih osoba i/ili volontera MUH-a, u ovom izvještajnom razdoblju ' + hrGl(E.A1.n, 'održana je ', 'održane su ', 'održano je ') + hrBr(E.A1.n, 'radionica izobrazbe', 'radionice izobrazbe', 'radionica izobrazbe') + ': ' +
    E.A1.L.map(function (t) { return t.a + ' (' + kD(t.d) + ')'; }).join('; ') + '.' : 'U ovom izvještajnom razdoblju nisu održane izobrazbe.';
  B.push({ id: 'A1', naslov: 'Aktivnost 1 (A1) – Edukacije OCD-a za provedbu Programa aktivnog starenja', polja: [
    { l: 'Status napretka', t: a1 },
    { l: 'Mjerljivi ishod – status napretka, obrazloženje', t: (E.A1.n ? 'U ovom izvještajnom razdoblju ' + hrGl(E.A1.n, 'provedena je ', 'provedene su ', 'provedeno je ') + hrBr(E.A1.n, 'edukacija', 'edukacije', 'edukacija') + ' za provedbu Programa aktivnog starenja.' : 'U ovom izvještajnom razdoblju nisu provedene edukacije za provedbu Programa aktivnog starenja.') + ' Od početka provedbe ukupno ' + hrGl(E.A1.uk, 'je provedena ', 'su provedene ', 'je provedeno ') + E.A1.uk + ' od 7 planiranih.' }],
    kol: E.A1.uk, kolZns: E.A1.n });
  // A2
  var r = [];
  if (E.a.n || E.b.n || E.c.n) {
    r.push('2.1. INFORMATIČKA PISMENOST- provedba informatičkih radionica za osobe starije životne dobi/ umirovljenike, uz sudjelovanje temeljem javnog poziva.');
    if (E.a.n) { r.push('a. POČETNI TEČAJ INFORMATIKE provodi se u ciklusima od 5 radionica u trajanju od 2 sata. Teme: osnovni rad na računalu, korištenje aplikacija, alata za komunikaciju na daljinu te pametnih telefona. ' + ekoRez(E.a, 1)); nemaP('Početni tečaj', E.a); }
    if (E.b.n) { r.push('b. NAPREDNI TEČAJ - ciklusi od 5 radionica u trajanju od 2 sata. Teme: napredna uporaba računala i pametnih telefona, obrada dig. fotografije, digitalni sadržaj. ' + ekoRez(E.b, 1)); nemaP('Napredni tečaj', E.b); }
    if (E.c.n) { r.push('c. RADIONICE KORIŠTENJA PAMETNIH UREĐAJA- 5 radionica u trajanju od 1 sata po ciklusu. ' + ekoRez(E.c, 1)); nemaP('Pametni uređaji', E.c); }
  }
  if (E.nh.n || E.sr.n || E.gv.n) {
    r.push('AKTIVNOST 2.2.1.');
    if (E.nh.n) { r.push('TEČAJ NORDIJSKOG HODANJA - organizira se kroz 8 radionica po ciklusu u trajanju od 1 sata. ' + ekoRez(E.nh, 1)); nemaP('Nordijsko hodanje', E.nh); }
    if (E.sr.n) { r.push('SPORTSKO-REKREATIVNE RADIONICE- starije osobe i umirovljenici se na aktivnostima bave rekreativno sportom te održavaju svoje psihofizičke sposobnosti. ' + ekoRez(E.sr)); nemaP('Sportsko-rekreativne radionice', E.sr); }
    if (E.gv.n) { r.push('GRUPNE VJEŽBE- organizirane radionice vježbanja i fitnesa. ' + ekoRez(E.gv)); nemaP('Grupne vježbe', E.gv); }
  }
  if (E.iz.n || E.kr.n) {
    r.push('AKTIVNOST 2.2.2.');
    if (E.iz.n) { r.push('JEDNODNEVNI IZLET- vođeni izlet na povijesnu lokaciju u RH. Izlet je održan ' + E.iz.L.map(function (t) { return kD(t.d) + t.d.slice(0, 4) + '.'; }).join(', ') + ' s ukupno ' + (E.iz.p ? hrBr(E.iz.p, 'korisnikom', 'korisnika', 'korisnika') : '[X] korisnika') + '.'); nemaP('Jednodnevni izlet', E.iz); }
    if (E.kr.n) { r.push('KREATIVNE RADIONICE- organizirane aktivnosti razvoja kreativnosti i „uradi sam” principa kroz razne kreativne metode i alate. ' + ekoRez(E.kr)); nemaP('Kreativne radionice', E.kr); }
  }
  if (E.jz.n) { r.push('AKTIVNOST 2.2.3.'); r.push('JAVNA ZDRAVSTVENA MANIFESTACIJA- aktivnosti uključuju mjerenje šećera i tlaka, preventivne preglede i predavanja. U ovom izvještajnom razdoblju ' + hrGl(E.jz.n, 'održana je ', 'održane su ', 'održano je ') + hrBr(E.jz.n, 'javnozdravstvena manifestacija', 'javnozdravstvene manifestacije', 'javnozdravstvenih manifestacija') + '.'); }
  if (!r.length) r.push('U ovom izvještajnom razdoblju nema evidentiranih aktivnosti Programa aktivnog starenja.');
  var g21 = E.a.n + E.b.n + E.c.n, g221 = E.nh.n + E.sr.n + E.gv.n, g222 = E.iz.n + E.kr.n;
  var obr = 'U ovom izvještajnom razdoblju ' + hrGl(E.A2.n, 'održana je ', 'održane su ', 'održano je ') + hrBr(E.A2.n, 'aktivnost', 'aktivnosti', 'aktivnosti') + ' Programa aktivnog starenja (2.1. informatička pismenost: ' + g21 + '; 2.2.1.: ' + g221 + '; 2.2.2.: ' + g222 + '; 2.2.3.: ' + E.jz.n + ')' +
    (E.A2.p ? ', u kojima je sudjelovalo ' + hrBr(E.A2.p, 'različita starija osoba i/ili umirovljenik', 'različite starije osobe i/ili umirovljenika', 'različitih starijih osoba i/ili umirovljenika') : ', u kojima je sudjelovalo [X] različitih starijih osoba i/ili umirovljenika') +
    '. Od početka provedbe ukupno je održano ' + hrBr(E.A2.uk, 'aktivnost', 'aktivnosti', 'aktivnosti') + '.';
  B.push({ id: 'A2', naslov: 'Aktivnost 2 (A2) – Program aktivnog starenja', polja: [{ l: 'Status napretka', t: r.join('\n') }, { l: 'Mjerljivi ishod – status napretka, obrazloženje', t: obr }], kol: E.A2.uk, kolZns: E.A2.n });
  // A3 (u aplikaciji A6)
  var a3 = 'Organizirana je provedba individualnog pravnog savjetovanja koju provodi kvalificirana pravnica. Aktivnost se odvija u prostorima Prijavitelja. Pravnica provodi aktivnosti individualnog savjetovanja jedan na jedan za starije osobe i/ili umirovljenike između ostalog u području nasljednog prava, imovinsko-pravnih odnosa, sklapanja ugovora o doživotnom i dosmrtnom uzdržavanju, ostvarivanju prava iz mirovinskog i zdravstvenog osiguranja, ostvarivanja prava na naknade i usluge u sustavu socijalne skrbi i dr.\n' +
    'U ovom izvještajnom razdoblju ' + hrGl(E.A3.n, 'provedena je ', 'provedene su ', 'provedeno je ') + hrBr(E.A3.n, 'aktivnost', 'aktivnosti', 'aktivnosti') + ' individualnog pravnog savjetovanja.';
  B.push({ id: 'A3', naslov: 'Aktivnost 3 (A3) – Individualna stručna savjetovanja · u aplikaciji A6', polja: [{ l: 'Status napretka', t: a3 },
    { l: 'Mjerljivi ishod – status napretka, obrazloženje', t: 'U ovom izvještajnom razdoblju ' + hrGl(E.A3.n, 'pohađano je ', 'pohađana su ', 'pohađano je ') + hrBr(E.A3.n, 'individualno pravno savjetovanje', 'individualna pravna savjetovanja', 'individualnih pravnih savjetovanja') + (E.A3.p ? ' (' + hrBr(E.A3.p, 'osoba', 'osobe', 'osoba') + ')' : '') + '. Od početka provedbe ukupno ' + E.A3.uk + ' od 135 planiranih godišnje.' }], kol: E.A3.uk, kolZns: E.A3.n });
  // A4 (u aplikaciji A7)
  var dub = E.A4.L.some(function (t) { return /dubrav/i.test(t.l + ' ' + t.m + ' ' + t.a); });
  var a4 = 'Organizirano je pokretanje INFO KUTAKA ZA STARIJE OSOBE putem kojih se pružaju usluge informiranja starijih osoba i/ili umirovljenika o raznim pitanjima njihovog interesa a uključujući socijalna prava poput mogućnosti ostvarivanja socijalnih usluga Hrvatskog zavoda za socijalni rad namijenjenih starijim osobama ili mogućnosti rada nakon ostvarivanja prava na mirovinu i dostupnim uslugama Hrvatskog zavoda za zapošljavanje vezano za mogućnost zapošljavanja umirovljenika, dostupnim programima koje uključuju kulturno-umjetničke aktivnosti za starije osobe i sl. Isto tako mogu dobiti informacije o ustanovama i drugim mjestima u lokalnoj zajednici na kojima starije osobe mogu ostvariti pristup relevantnim i točnim informacijama iz različitih područja njihova interesa.\n' +
    'Info kutak ' + (E.n === 1 ? 'se u ovom razdoblju uspostavio' : 'u ovom razdoblju djeluje') + (dub ? ' na lokacijama:' : ' na lokaciji:') + '\n- Info kutak u prostorima Matice umirovljenika Hrvatske' + (dub ? '\n- Info kutak u prostorima Doma za starije osobe Dubrava' : '') + '\n\n' +
    'Zaposlenik MUH-a - Koordinator aktivnosti prikuplja relevantne informacije, samostalno ili na upit starijih osoba, te ih stavlja na raspolaganje zainteresiranim osobama kroz individualni kontakt i objavu informacija kroz razne kanale.\n\n' +
    'Provedeno je ' + hrBr(E.A4.n, 'informiranje', 'informiranja', 'informiranja') + ' putem otvorenog info kutka za starije osobe i/ili umirovljenike.';
  B.push({ id: 'A4', naslov: 'Aktivnost 4 (A4) – Informiranje starijih osoba (info kutak) · u aplikaciji A7', polja: [{ l: 'Status napretka', t: a4 },
    { l: 'Mjerljivi ishod – status napretka, obrazloženje', t: 'U ovom izvještajnom razdoblju ' + hrGl(E.A4.n, 'pruženo je ', 'pružena su ', 'pruženo je ') + hrBr(E.A4.n, 'informiranje', 'informiranja', 'informiranja') + ' putem otvorenog info kutka, uz kratke upitnike/izjave korisnika, potpisne liste korisnika informiranja i izvještaje o provedenom informiranju. Od početka provedbe ukupno ' + E.A4.uk + ' od 135 planiranih godišnje.' }], kol: E.A4.uk, kolZns: E.A4.n });
  // KV
  var K = {}; E.kv.forEach(function (x) { var k = K[x.kat] = K[x.kat] || { n: 0, b: 0 }; k.n++; k.b += x.b || 1; });
  var kvT = { web_esf: function (k) { return 'Objavljena je objava o dobivenoj potpori iz ESF+ na mrežnim (web) stranicama Prijavitelja i Partnera.'; },
    vanjsko: function (k) { return 'Postavljeno je ' + hrBr(k.n, 'oglas', 'oglasa', 'oglasa') + ' o projektu putem sredstava vanjskog oglašavanja (jumbo plakat / city light).'; },
    video: function (k) { return 'Objavljeno je ' + hrBr(k.n, 'promotivna video snimka', 'promotivne video snimke', 'promotivnih video snimaka') + ' o projektu na mrežnim stranicama Prijavitelja i Partnera te na društvenim mrežama.'; },
    rollup: function () { return 'Nabavljen je i izložen reklamni stalak tzv. „Roll-up banner” o projektu.'; },
    plakati: function (k) { return 'Postavljeno je ' + hrBr(k.b, 'promotivni plakat', 'promotivna plakata', 'promotivnih plakata') + ' o projektu veličine najmanje A2 formata.'; },
    letci: function (k) { return 'Podijeljeno je ' + hrBr(k.b, 'promotivni letak', 'promotivna letka', 'promotivnih letaka') + '.'; },
    mediji: function (k) { return 'Objavljeno je ' + hrBr(k.n, 'PR članak', 'PR članka', 'PR članaka') + ' na internetskim portalima.'; },
    tisak: function (k) { return 'Objavljeno je ' + hrBr(k.n, 'objava', 'objave', 'objava') + ' u tisku.'; },
    drustvene: function (k) { return 'Objavljeno je ' + hrBr(k.n, 'objava', 'objave', 'objava') + ' o projektu na društvenim mrežama.'; },
    web: function (k) { return 'Objavljeno je ' + hrBr(k.n, 'objava', 'objave', 'objava') + ' o projektu na mrežnim stranicama.'; },
    dogadjanja: function (k) { return 'Projekt je predstavljen na ' + hrBr(k.n, 'događanju', 'događanja', 'događanja') + '.'; } };
  var kvL = Object.keys(kvT).filter(function (k) { return K[k]; }).map(function (k) { return kvT[k](K[k]); });
  if (!kvL.length) { kvL.push('[U aplikaciji (Komunikacija i vidljivost) za ovo razdoblje nema upisanih elemenata vidljivosti.]'); upoz.push('KV: u ovom ZNS-u nema upisanih elemenata vidljivosti.'); }
  B.push({ id: 'KV', naslov: 'Aktivnost 5 (KV) – Komunikacija i vidljivost', polja: [{ l: 'Status napretka', t: kvL.join('\n') },
    { l: 'Mjerljivi ishod – status napretka, obrazloženje', t: 'U ovom izvještajnom razdoblju ' + hrGl(E.kv.length, 'provedena je ', 'provedene su ', 'provedeno je ') + hrBr(E.kv.length, 'aktivnost', 'aktivnosti', 'aktivnosti') + ' radi promocije projekta. Od početka provedbe ukupno ' + E.kvUk + '.' }], kol: E.kvUk, kolZns: E.kv.length });
  // UP
  var tj = E.up.tj, kq = E.up.kv;
  var up = 'Upravljanje projektom uključuje administrativno upravljanje provedbom, osiguravanje administrativnog i revizijskog traga (dokazna dokumentacija pripadnosti ciljnoj skupini, potpisne liste, fotografiranje, evidencija dolazaka, izvješća o radu, ugovori o radu, ugovori o djelu, isplatne liste, JOPPD, izvodi) te komunikacija i izvještavanje provedbenim tijelima o provedbi i rezultatima projekta (zahtjevi, pojašnjenja, upravljanje izmjenama i sl.). ' +
    (tj.length ? hrGl(tj.length, 'Proveden je ', 'Provedena su ', 'Provedeno je ') + hrBr(tj.length, 'tjedni sastanak', 'tjedna sastanka', 'tjednih sastanaka') + ' projektnog tima (' + tj.map(function (t) { return kD(t.d); }).join(', ') + ')' : 'U ovom razdoblju nisu evidentirani tjedni sastanci projektnog tima') +
    (kq.length ? ' te ' + hrBr(kq.length, 'kvartalni sastanak', 'kvartalna sastanka', 'kvartalnih sastanaka') + ' koordinacije partnera (' + kq.map(function (t) { return kD(t.d) + t.d.slice(0, 4) + '.'; }).join(', ') + ').' : '.');
  if (!kq.length) upoz.push('UP: u ovom ZNS-u nema evidentiranog kvartalnog sastanka partnera.');
  if (bezPol.length) upoz.unshift('Polaznici još nisu povezani s potpisnim listama (' + bezPol.join(', ') + ', A2 ukupno) – u tekstu stoji [X]; broj se upisuje sam kad se liste obrade.');
  B.push({ id: 'UP', naslov: 'Aktivnost 6 (UP) – Upravljanje projektom', polja: [{ l: 'Status napretka', t: up }] });
  return { B: B, upoz: upoz };
}
function kopirajTekst(t) {
  var ok = function () { toast('Kopirano – zalijepite u eKoheziju.'); };
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t).then(ok, function () { kopirajStaro(t); ok(); });
  kopirajStaro(t); ok();
}
function kopirajStaro(t) { var a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove(); }
function ekoCrtaj(R) {
  var el = $('#pgEko'); if (!el) return;
  var sad = Math.floor((R.pmDanas - 1) / 3) + 1;
  if (!S.ekoZns) S.ekoZns = Math.max(1, sad - 1);
  var E = ekoIzracun(R, S.ekoZns), X = ekoBlokovi(E);
  var btn = []; for (var i = 1; i <= Math.max(sad, S.ekoZns); i++) btn.push('<button type="button" data-z="' + i + '" class="btn sm ' + (i === S.ekoZns ? 'primary' : 'ghost') + '">ZNS' + i + (i === sad ? ' (tekući)' : '') + '</button>');
  var h = '<h3>Tekst za eKoheziju – ZNS' + E.n + '</h3><p class="muted small">' + esc(E.z.tekst) + ' · tekst prati polja „Status napretka” i „Mjerljivi ishod – obrazloženje” iz eKohezije; brojke se same ažuriraju iz evidencije. Tekst možete doraditi prije kopiranja.</p>' +
    '<div class="btnrow">' + btn.join('') + '<button type="button" class="btn gold sm" id="ekoSve">Kopiraj sve</button></div>';
  if (X.upoz.length || E.bezEv) h += '<div class="obavijest warn small">' + X.upoz.map(esc).join('<br>') + (E.bezEv ? (X.upoz.length ? '<br>' : '') + esc('U kalendaru je u ovom razdoblju još ' + hrBr(E.bezEv, 'termin', 'termina', 'termina') + ' bez evidencije – nisu ubrojeni dok se ne učitaju potpisne liste.') : '') + '</div>';
  var sveT = [];
  X.B.forEach(function (b, bi) {
    h += '<div class="ekoBlok"><h4>' + esc(b.naslov) + '</h4>';
    sveT.push(b.naslov.toUpperCase());
    b.polja.forEach(function (p, pi) {
      sveT.push(p.l + ':\n' + p.t);
      h += '<div class="ekoPolje"><div class="ekoZag"><b class="small">' + esc(p.l) + '</b><button type="button" class="btn ghost sm" data-k="' + bi + '-' + pi + '">Kopiraj</button></div><textarea id="eko' + bi + '-' + pi + '" rows="' + Math.min(14, Math.max(3, Math.ceil(p.t.length / 95) + (p.t.match(/\n/g) || []).length)) + '">' + esc(p.t) + '</textarea></div>';
    });
    if (b.kol != null) { h += '<p class="small">Količina – ostvareno (ukupno do kraja ZNS' + E.n + '): <b>' + b.kol + '</b> · u ovom ZNS-u: <b>' + b.kolZns + '</b></p>'; sveT.push('Količina – ostvareno: ' + b.kol); }
    h += '</div>';
    sveT.push('');
  });
  el.innerHTML = h;
  $$('#pgEko [data-z]').forEach(function (b) { b.onclick = function () { S.ekoZns = +b.getAttribute('data-z'); ekoCrtaj(R); dupliCrtaj(); zipCrtaj(); }; });
  $$('#pgEko [data-k]').forEach(function (b) { b.onclick = function () { kopirajTekst($('#eko' + b.getAttribute('data-k')).value); }; });
  $('#ekoSve').onclick = function () { kopirajTekst(sveT.join('\n')); };
}

/* ═══ PONOVLJENE FOTOGRAFIJE I VIDEO (unutar iste aktivnosti) ═══════════ */
var OT_PRAG = { foto: 18, video: 12 }, OT_ISTA = 6;
function grupaOtiska(sifra, aktivnost) {
  var s = String(sifra || '').toUpperCase().replace(/\s+/g, '');
  if (/^UP/.test(s)) return 'UP|' + (/kvartal|partner/i.test(aktivnost || '') ? 'K' : 'T');
  if (/^A\.?6/.test(s)) return 'A6'; if (/^A\.?7/.test(s)) return 'A7';
  return s;
}
/** Vizualni otisak (dHash 16×16 = 256 bita, heks) iz slike. */
function otisakIzBloba(blob) {
  return createImageBitmap(blob, { imageOrientation: 'from-image' }).then(function (bmp) {
    var c = document.createElement('canvas'); c.width = 17; c.height = 16;
    var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(bmp, 0, 0, 17, 16);
    var d = x.getImageData(0, 0, 17, 16).data, g = [], i, hex = '', nib = 0, b = 0;
    for (i = 0; i < 17 * 16; i++) g.push(d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114);
    for (var y = 0; y < 16; y++) for (var xx = 0; xx < 16; xx++) {
      nib = (nib << 1) | (g[y * 17 + xx] > g[y * 17 + xx + 1] ? 1 : 0);
      if (++b % 4 === 0) { hex += nib.toString(16); nib = 0; }
    }
    try { bmp.close(); } catch (e) {}
    return hex;
  });
}
var POP4 = [0, 1, 1, 2, 1, 2, 2, 3, 1, 2, 2, 3, 2, 3, 3, 4];
function hamming(a, b) { if (!a || !b || a.length !== b.length) return 999; var n = 0; for (var i = 0; i < a.length; i++) n += POP4[parseInt(a[i], 16) ^ parseInt(b[i], 16)]; return n; }
function b64UBlob(b64, mime) { var s = atob(b64), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Blob([u], { type: mime || 'image/jpeg' }); }
/** Redovi lista „Otisci”: [id, tid, md5, otisak, kljuc, sifra, aktivnost, datum, naziv, vrsta, url] → parovi ponovljenih. */
function otisciDuplikati(rows) {
  var G = {}, poKljucu = {}, parovi = [];
  rows.forEach(function (r) { var o = { id: r[0], tid: r[1], md5: r[2], ot: r[3], kljuc: r[4], sifra: r[5], akt: r[6], datum: String(r[7]).slice(0, 10), naziv: r[8], vrsta: r[9], url: r[10], izv: r[12] || '' }; (G[grupaOtiska(o.sifra, o.akt)] = G[grupaOtiska(o.sifra, o.akt)] || []).push(o); });
  Object.keys(G).forEach(function (g) {
    var L = G[g];
    for (var i = 0; i < L.length; i++) for (var j = i + 1; j < L.length; j++) {
      var a = L[i], b = L[j], tip = '';
      if (a.id === b.id) continue;
      if ((a.md5 && (a.md5 === b.md5 || a.md5 === b.izv)) || (a.izv && (a.izv === b.izv || a.izv === b.md5)) || (a.tid && a.tid === b.tid)) tip = 'ista datoteka';
      else if (a.vrsta === b.vrsta && a.ot && b.ot) { var h = hamming(a.ot, b.ot); if (h <= OT_ISTA) tip = 'ista fotografija'; else if (h <= (OT_PRAG[a.vrsta] || 12)) tip = 'vrlo slična – provjerite'; }
      if (!tip) continue;
      if (a.vrsta === 'video' && tip !== 'ista datoteka' && tip !== 'ista fotografija') tip = 'vrlo sličan video – provjerite';
      parovi.push({ a: a, b: b, tip: tip, grupa: g });
      [[a, b], [b, a]].forEach(function (x) { (poKljucu[x[0].kljuc] = poKljucu[x[0].kljuc] || []).push({ ja: x[0], drugi: x[1], tip: tip }); });
    }
  });
  parovi.sort(function (x, y) { return x.grupa.localeCompare(y.grupa) || x.a.datum.localeCompare(y.a.datum); });
  return { poKljucu: poKljucu, parovi: parovi };
}
function otisciPostavi(rows, vrijeme) {
  S.otisci = rows; S.duplikati = otisciDuplikati(rows); S.otisciVrijeme = vrijeme || Date.now();
  return ZP.kesSpremi('otisci', { r: rows, t: S.otisciVrijeme });
}
function otisciIzKesa() {
  if (S.otisci) return Promise.resolve(S.otisci);
  if (naMrezi()) return ZP.api('otisciCitaj').then(function (rows) { return otisciPostavi(rows, Date.now()).then(function () { return rows; }); })
    .catch(function () { return ZP.kesUzmi('otisci').then(function (k) { return k && k.r ? k.r : null; }); });
  return ZP.kesUzmi('otisci').then(function (k) { if (k && k.r) { S.otisci = k.r; S.duplikati = otisciDuplikati(k.r); S.otisciVrijeme = k.t; } return S.otisci || null; });
}
/** Prolaz kroz mape termina: nove fotografije/video dobiju otisak; obrisane se miču. kljucevi = samo ti termini. */
function otisciProvjeri(napredak, kljucevi) {
  if (S.otisciRadi) return S.otisciRadi;
  var vidjeno = {}, puni = !kljucevi;
  var korak = function (od) {
    return ZP.api('otisciSkeniraj', od, kljucevi || null).then(function (r) {
      (r.vidjeno || []).forEach(function (id) { vidjeno[id] = 1; });
      if (napredak) napredak(r.sljedeci == null ? r.ukupno : r.sljedeci, r.ukupno);
      var redovi = [];
      return (r.nove || []).reduce(function (p, d) {
        return p.then(function () { return d.b64 ? otisakIzBloba(b64UBlob(d.b64)).catch(function () { return ''; }) : ''; })
          .then(function (ot) { redovi.push([d.id, d.tid, d.md5 || '', ot, d.kljuc, d.sifra, d.aktivnost, d.datum, d.naziv, d.vrsta, d.url]); });
      }, Promise.resolve()).then(function () { return redovi.length ? ZP.api('otisciSpremi', redovi) : 0; })
        .then(function () { return r.sljedeci == null ? null : korak(r.sljedeci); });
    });
  };
  S.otisciRadi = korak(0).then(function () { return ZP.api('otisciCitaj'); }).then(function (rows) {
    if (!puni) return rows;
    var visak = rows.filter(function (r) { return !vidjeno[r[0]]; }).map(function (r) { return r[0]; });
    if (!visak.length) return rows;
    return ZP.api('otisciMakni', visak).then(function () { return rows.filter(function (r) { return vidjeno[r[0]]; }); });
  }).then(function (rows) { return otisciPostavi(rows).then(function () { return rows; }); })
    .then(function (x) { S.otisciRadi = null; return x; }, function (e) { S.otisciRadi = null; throw e; });
  return S.otisciRadi;
}
/** MD5 (inkrementalno, za velike datoteke) – isti otisak kao Google Drive md5Checksum. */
function Md5() { this.h = [1732584193, -271733879, -1732584194, 271733878]; this.buf = new Uint8Array(64); this.bl = 0; this.len = 0; this.x = new Int32Array(16); }
Md5.K = (function () { var k = []; for (var i = 0; i < 64; i++) k[i] = (Math.abs(Math.sin(i + 1)) * 4294967296) | 0; return k; })();
Md5.S = [7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21];
Md5.prototype.blok = function (b, o) {
  var x = this.x, i;
  for (i = 0; i < 16; i++) x[i] = b[o + i * 4] | (b[o + i * 4 + 1] << 8) | (b[o + i * 4 + 2] << 16) | (b[o + i * 4 + 3] << 24);
  var a = this.h[0], bb = this.h[1], c = this.h[2], d = this.h[3], f, g, t, K = Md5.K, S = Md5.S;
  for (i = 0; i < 64; i++) {
    if (i < 16) { f = (bb & c) | (~bb & d); g = i; }
    else if (i < 32) { f = (d & bb) | (~d & c); g = (5 * i + 1) & 15; }
    else if (i < 48) { f = bb ^ c ^ d; g = (3 * i + 5) & 15; }
    else { f = c ^ (bb | ~d); g = (7 * i) & 15; }
    t = d; d = c; c = bb;
    var s = (a + f + K[i] + x[g]) | 0;
    bb = (bb + ((s << S[i]) | (s >>> (32 - S[i])))) | 0; a = t;
  }
  this.h[0] = (this.h[0] + a) | 0; this.h[1] = (this.h[1] + bb) | 0; this.h[2] = (this.h[2] + c) | 0; this.h[3] = (this.h[3] + d) | 0;
};
Md5.prototype.dodaj = function (u) {
  var i = 0, n = u.length; this.len += n;
  if (this.bl) { while (this.bl < 64 && i < n) this.buf[this.bl++] = u[i++]; if (this.bl === 64) { this.blok(this.buf, 0); this.bl = 0; } }
  for (; i + 64 <= n; i += 64) this.blok(u, i);
  while (i < n) this.buf[this.bl++] = u[i++];
  return this;
};
Md5.prototype.kraj = function () {
  var bitovi = this.len * 8, pad = new Uint8Array(((this.bl < 56 ? 56 : 120) - this.bl) + 8); pad[0] = 0x80;
  var lo = bitovi >>> 0, hi = Math.floor(bitovi / 4294967296), p = pad.length - 8;
  for (var i = 0; i < 4; i++) { pad[p + i] = (lo >>> (8 * i)) & 255; pad[p + 4 + i] = (hi >>> (8 * i)) & 255; }
  this.dodaj(pad);
  var hex = ''; this.h.forEach(function (w) { for (var j = 0; j < 4; j++) hex += ((w >>> (8 * j)) & 255).toString(16).padStart(2, '0'); });
  return hex;
};
/** MD5 cijele datoteke (u dijelovima od 8 MB). */
function md5Datoteke(f, napredak) {
  var m = new Md5(), CH = 8 * 1024 * 1024, st = 0;
  var dalje = function () {
    if (st >= f.size) return Promise.resolve(m.kraj());
    return f.slice(st, st + CH).arrayBuffer().then(function (ab) { m.dodaj(new Uint8Array(ab)); st += CH; if (napredak) napredak(Math.min(1, st / f.size)); return dalje(); });
  };
  return dalje();
}
/**
 * Prije spremanja fotografije ili videa: je li ista datoteka (MD5 originala, ili kod fotografije i vizualni otisak)
 * već priložena uz neki termin iste aktivnosti? Vraća { dalje, izvor (MD5), otisak }.
 */
function provjeriPonovljenu(t, f, vrsta) {
  vrsta = vrsta || 'foto';
  var izvor = '', otisak = '';
  return md5Datoteke(f).catch(function () { return ''; }).then(function (h) {
    izvor = h;
    return vrsta === 'foto' ? otisakIzBloba(f).catch(function () { return ''; }) : '';
  }).then(function (ot) {
    otisak = ot;
    var sv = naMrezi() ? ZP.api('otisciCitaj').then(function (rows) { otisciPostavi(rows, S.otisciVrijeme || Date.now()); return rows; }).catch(function () { return otisciIzKesa(); }) : otisciIzKesa();
    return Promise.all([sv, ZP.redSvi().catch(function () { return []; })]);
  }).then(function (rr) {
    var rows = (rr[0] || []).slice();
    (rr[1] || []).forEach(function (q) {          // fotografije/video koji još čekaju slanje
      if (q.tip === 'datoteka' && q.izvor && q.termin) rows.push(['red-' + q.id, '', '', q.otisak || '', String(q.termin.kljuc), q.termin.sifra || '', q.termin.aktivnost || q.termin.kratko || '', q.termin.datum, q.ime || q.naziv || '', q.vrsta, '', '', q.izvor]);
    });
    if (!rows || !rows.length) return { dalje: true, izvor: izvor, otisak: otisak };
    var g = grupaOtiska(t.sifra, t.aktivnost || t.kratko), naj = null;
    rows.forEach(function (r) {
      if (grupaOtiska(r[5], r[6]) !== g) return;
      if (izvor && (r[2] === izvor || r[12] === izvor)) { if (!naj || naj.h > 0) naj = { h: 0, r: r, tip: 'ista datoteka' }; return; }
      if (vrsta === 'foto' && r[9] === 'foto' && otisak && r[3]) { var h = hamming(otisak, r[3]); if (h <= OT_ISTA && (!naj || h < naj.h)) naj = { h: h, r: r, tip: 'ista fotografija' }; }
    });
    if (!naj) return { dalje: true, izvor: izvor, otisak: otisak };
    var r = naj.r, isti = r[4] === String(t.kljuc), sto = vrsta === 'video' ? 'Ovaj video je' : 'Ova fotografija je';
    var ok = confirm('⚠ DUPLIĆ\n\n' + (isti ? sto + ' već priložen' + (vrsta === 'video' ? '' : 'a') + ' uz ovaj termin.' : sto + ' već korišten' + (vrsta === 'video' ? '' : 'a') + ': ' + lijepDatum(String(r[7]).slice(0, 10)) + ' (' + r[6] + ').') +
      '\n' + r[8] + '\n\nSvejedno spremiti?');
    return { dalje: ok, izvor: izvor, otisak: otisak };
  }).catch(function () { return { dalje: true, izvor: izvor, otisak: otisak }; });
}
ZP.naOtisak = function (red) {
  if (!S.otisci) return;
  S.otisci = S.otisci.filter(function (r) { return r[0] !== red[0]; }).concat([red]);
  otisciPostavi(S.otisci, S.otisciVrijeme);
};
function duplikatiTermina(t) { return (S.duplikati && S.duplikati.poKljucu[t.kljuc]) || []; }
function dupliBanner(t) {
  var L = duplikatiTermina(t); if (!L.length) return '';
  return '<div class="obavijest bad dupliBan"><b><span class="dupl">!</span> ' + (L.length === 1 ? 'Fotografija/video već korišten' : L.length + ' fotografija/videa već korišteno') + ' u istoj aktivnosti</b><ul class="small">' +
    L.map(function (x) { return '<li><a href="' + esc(x.ja.url) + '" target="_blank" rel="noopener">' + esc(x.ja.naziv) + '</a> – ' + esc(x.tip) + ', već korištena: <b>' + esc(lijepDatum(x.drugi.datum)) + '</b> (<a href="' + esc(x.drugi.url) + '" target="_blank" rel="noopener">' + esc(x.drugi.naziv) + '</a>)</li>'; }).join('') + '</ul></div>';
}
function dupliOznaci(t) {
  var L = duplikatiTermina(t); if (!L.length) return;
  var idIz = function (u) { var m = String(u || '').match(/\/d\/([A-Za-z0-9_-]{10,})/); return m ? m[1] : u; };
  var po = {}; L.forEach(function (x) { (po[idIz(x.ja.url)] = po[idIz(x.ja.url)] || []).push(x); });
  $$('#tSadrzaj .popis a').forEach(function (a) {
    var x = po[idIz(a.getAttribute('href'))]; if (!x || a.parentNode.querySelector('.dupl')) return;
    var s = document.createElement('span'); s.className = 'duplOzn';
    s.innerHTML = ' <span class="dupl">!</span> <span class="small" style="color:var(--bad)">već korištena: ' + esc(x.map(function (y) { return lijepDatum(y.drugi.datum); }).join(', ')) + '</span>';
    a.after(s);
  });
}
function dupliCrtaj() {
  var el = $('#pgDupl'); if (!el) return;
  var D = S.duplikati, h = '<h3>Ponovljene fotografije i videa</h3><p class="muted small">Uspoređuju se fotografije i videa unutar iste aktivnosti (npr. samo nordijsko hodanje): ista datoteka ili ista fotografija drugačije spremljena. ' +
    (S.otisciVrijeme ? 'Zadnja provjera: ' + new Date(S.otisciVrijeme).toLocaleString('hr-HR') + '.' : 'Još nije provjereno.') + '</p>' +
    '<div class="btnrow"><button type="button" class="btn ghost sm" id="duplBtn">Provjeri sada</button></div><div id="duplNapr" class="small muted"></div>';
  if (D) {
    var P = D.parovi.filter(function (p) { var z = S.ekoZns; return !z || znsZaDatum(p.a.datum) === 'ZNS' + z || znsZaDatum(p.b.datum) === 'ZNS' + z; });
    if (!P.length) h += '<div class="obavijest ok small">' + (S.ekoZns ? 'U ZNS' + S.ekoZns + ' ' : '') + 'nema ponovljenih fotografija ni videa.</div>';
    else h += '<div class="obavijest bad small"><span class="dupl">!</span> ' + (S.ekoZns ? 'ZNS' + S.ekoZns + ': ' : '') + P.length + ' ' + hrGl(P.length, 'par', 'para', 'parova') + ' ponovljenih datoteka.</div><ul class="popis small">' + P.map(function (p) {
      return '<li><span class="ime"><span class="dupl">!</span> <b>' + esc(p.a.akt || p.grupa) + '</b> · ' + esc(p.tip) + '<br>' +
        '<a href="' + esc(p.a.url) + '" target="_blank" rel="noopener">' + esc(lijepDatum(p.a.datum)) + ' – ' + esc(p.a.naziv) + '</a><br>' +
        '<a href="' + esc(p.b.url) + '" target="_blank" rel="noopener">' + esc(lijepDatum(p.b.datum)) + ' – ' + esc(p.b.naziv) + '</a></span></li>';
    }).join('') + '</ul>';
  }
  el.innerHTML = h;
  $('#duplBtn').onclick = function () { dupliPokreni(true); };
}
function dupliPokreni(rucno) {
  var n = $('#duplNapr'); if (n) n.textContent = 'Provjeravam mape termina…';
  return otisciProvjeri(function (i, uk) { var x = $('#duplNapr'); if (x) x.textContent = 'Provjeravam mape termina… ' + i + ' / ' + uk; })
    .then(function () { dupliCrtaj(); if (rucno) toast('Provjera ponovljenih fotografija je gotova.'); })
    .catch(function (e) { var x = $('#duplNapr'); if (x) x.textContent = /Nepoznata akcija/.test(e.message) ? 'Provjera će raditi kad se objavi nova verzija API-ja.' : 'Greška: ' + e.message; });
}

/* ═══ ZIP PO RADIONICI (mapa ZNSn s razdobljem) ═════════════════════════ */
function bezDijakr(s) { return String(s || '').replace(/[čć]/g, 'c').replace(/[ČĆ]/g, 'C').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/š/g, 's').replace(/Š/g, 'S').replace(/ž/g, 'z').replace(/Ž/g, 'Z'); }
/** Shema imenovanja (Robertova tablica, 2.12.2026.). */
function zipShema(sifra, aktivnost) {
  var s = String(sifra || '').toUpperCase().replace(/\s+/g, ''), a = norm(aktivnost);
  if (s === 'A.2.1.A') return { kod: 'A.2.1.a', opis: 'INF Osnovni', cik: 5, mapa: 'A.2.1.a INF Osnovni' };
  if (s === 'A.2.1.B') return { kod: 'A.2.1.b', opis: 'INF Napredni', cik: 5, mapa: 'A.2.1.b INF Napredni' };
  if (s === 'A.2.1.C') return { kod: 'A.2.1.c', opis: 'INF Pametni Tel', cik: 5, mapa: 'A.2.1.c INF Pametni Tel' };
  if (s === 'A.2.2.1.A') return { kod: 'A.2.2.1.a', opis: 'Nord Hod', cik: 8, mapa: 'A.2.2.1.a Nordijsko hodanje' };
  if (s === 'A.2.2.1.B' || s === 'A.2.2.1.C') {
    var o = /disanj/.test(a) ? 'Disanje_Grupne Vjezbe' : /muzik/.test(a) ? 'Muzikoterapija_Sport Rek' : /ravnotez|siguran korak/.test(a) ? 'Ravnoteza_Sport Rek' : /samomasa|napetost/.test(a) ? 'Samomasaza_Sport Rek' : (s === 'A.2.2.1.C' ? 'Grupne Vjezbe' : 'Sport Rek');
    return { kod: 'A.2.2.1.b', opis: o, mapa: 'A.2.2.1.b Sportsko-rekreativne i grupne vjezbe', grupa: s };
  }
  if (s === 'A.2.2.A') return { kod: 'A.2.2.2.a', opis: 'Jednodnevni izlet', bezRad: true, mapa: 'A.2.2.2.a Jednodnevni izlet' };
  if (s === 'A.2.2.B') return { kod: 'A.2.2.2.b', opis: (/dekup|decoup/.test(a) ? 'Decoupage_' : /recikl/.test(a) ? 'Recikl Mat_' : '') + 'Kreat Rad', mapa: 'A.2.2.2.b Kreativne radionice' };
  if (/^A\.?2\.3|^A\.2\.2\.3/.test(s)) return { kod: 'A.2.2.3', opis: 'JZ Manif', mapa: 'A.2.2.3 Javnozdravstvene manifestacije' };
  if (/^A\.?6/.test(s)) return { kod: 'A.6.', opis: 'Indiv Struc Sav', mapa: 'A.6 Individualna pravna savjetovanja', vrsta: 'A6' };
  if (/^A\.?7/.test(s)) return { kod: 'A.7.', opis: 'Info Kutak', mapa: 'A.7 Info kutak', vrsta: 'A7' };
  if (/^UP/.test(s)) return /kvartal|partner/.test(a) ? { kod: 'UP.', opis: 'Kvartalni sastanak Partnera', bezRad: true, mapa: 'UP Upravljanje projektom', vrsta: 'UP' } : { kod: 'UP.', opis: 'Tjedni Sast', bezRad: true, mapa: 'UP Upravljanje projektom', vrsta: 'UP' };
  if (/^A\.?1/.test(s)) { var x = s.replace(/^A\.?1\.?/, ''); return { kod: 'A.1.' + x, opis: bezDijakr(aktivnost).replace(/[\\\/:*?"<>|_]+/g, ' ').trim(), mapa: 'A.1 Edukacije', vrsta: 'A1' }; }
  return { kod: s, opis: bezDijakr(aktivnost).replace(/[\\\/:*?"<>|_]+/g, ' ').trim(), mapa: s };
}
/** Ciklus/radionica po terminu: iz uvezenih ključeva (-C/-R), za nove redom unutar iste šifre. */
function zipBrojevi(termini) {
  var G = {}, out = {};
  termini.forEach(function (t) { var g = String(t.sifra).toUpperCase().replace(/\s+/g, '') + (/^UP/i.test(t.sifra) ? (/kvartal|partner/i.test(t.aktivnost) ? 'K' : 'T') : ''); (G[g] = G[g] || []).push(t); });
  Object.keys(G).forEach(function (g) {
    var zadnji = null;
    G[g].slice().sort(function (a, b) { return a.datum.localeCompare(b.datum) || a.kljuc.localeCompare(b.kljuc); }).forEach(function (t) {
      var sh = zipShema(t.sifra, t.aktivnost), mc = String(t.kljuc).match(/-C(\d+)/), mr = String(t.kljuc).match(/-R(\d+)/), b;
      if (/^H-/.test(t.kljuc)) { b = { c: mc ? +mc[1] : 0, r: mr ? +mr[1] : 0 }; if (b.r) zadnji = b; }
      else if (sh.cik) { b = zadnji && zadnji.c && zadnji.r < sh.cik ? { c: zadnji.c, r: zadnji.r + 1 } : { c: zadnji && zadnji.c ? zadnji.c + 1 : 1, r: 1 }; zadnji = b; }
      else { b = { c: 0, r: (zadnji ? zadnji.r : 0) + 1 }; zadnji = b; }
      out[t.kljuc] = b;
    });
  });
  return out;
}
function zipBaza(t, br, raspon) {
  var sh = zipShema(t.sifra, t.aktivnost), d = [sh.kod];
  if (sh.cik && br && br.c) d.push('Ciklus ' + br.c);
  if (!sh.bezRad && raspon) d.push('Radionica ' + raspon);
  else if (!sh.bezRad && br && br.r) d.push('Radionica ' + br.r);
  d.push(sh.opis);
  return { sh: sh, baza: d.join('_'), ymd: String(t.datum).replace(/-/g, '') };
}
/** Je li radionica potpuna za zip (po vrsti aktivnosti). */
function zipSpremnost(t, dat) {
  var n = function (v) { return dat.filter(function (d) { return d.vrsta === v; }).length; };
  var sh = zipShema(t.sifra, t.aktivnost), fali = [], pot = n('potpisna'), on = n('online');
  if (sh.vrsta === 'A6' || sh.vrsta === 'A7') { if (!pot) fali.push('potpisna lista'); }
  else if (sh.vrsta === 'UP' || sh.vrsta === 'A1') { if (!pot && !on) fali.push('potpisna lista ili snimka zaslona'); }
  else if (sh.kod === 'A.2.2.2.a') { if (!pot) fali.push('potpisna lista'); if (!n('foto')) fali.push('fotografija'); }
  else { if (!pot) fali.push('potpisna lista'); if (!n('foto')) fali.push('fotografija'); if (!n('video')) fali.push('video'); }
  return { ok: !fali.length, fali: fali };
}
function zipPotpis(dat) {
  var s = dat.filter(function (d) { return d.vrsta !== 'kalendar' && d.vrsta !== 'zip'; }).map(function (d) { return d.tid + ':' + d.velicina; }).sort().join('|'), h = 5381;
  for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return 'zzbs-zip:' + h.toString(36) + ':' + dat.length;
}
/** eKohezija prima zip do 200 MB – za zip se video i fotografije smanjuju što više, a da se sve jasno vidi. */
var ZIP_VIDEO = { px: 640, bitrate: 600000, audio: 48000, prag: 3 * 1024 * 1024 }, ZIP_FOTO = { px: 1600, kvaliteta: 0.72, prag: 400 * 1024 }, ZIP_EKO_MAX = 190 * 1024 * 1024;
var ZIP_VRSTA = { foto: 'FOTO', video: 'VIDEO', potpisna: 'POTPISNA LISTA', dokaz: 'IZVJ', online: 'ONLINE', napomena: 'NAPOMENA', izvjesce: 'IZVJESCE', ostalo: 'DOKUMENT' };
function zipPreuzmi(d, napredak) {
  var CH = 16 * 1024 * 1024, ISTOVREMENO = 3;
  var dekod = function (b64) { var s = atob(b64), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
  if (!d.velicina) {                       // veličina nepoznata – redom do kraja
    var dij = [], st = 0;
    var dalje = function () { return ZP.api('dio', d.tid, st, CH).then(function (b) { var u = dekod(b); dij.push(u); st += u.length; return u.length < CH ? new Blob(dij, { type: d.mime }) : dalje(); }); };
    return dalje();
  }
  var n = Math.ceil(d.velicina / CH), dijelovi = new Array(n), gotovo = 0, sljedeci = 0;
  var radnik = function () {
    if (sljedeci >= n) return Promise.resolve();
    var k = sljedeci++;
    var pokusaj = function (p) {
      return ZP.api('dio', d.tid, k * CH, CH).catch(function (e) { if (p < 3) return new Promise(function (r) { setTimeout(r, 3000 * (p + 1)); }).then(function () { return pokusaj(p + 1); }); throw e; });
    };
    return pokusaj(0).then(function (b) { dijelovi[k] = dekod(b); gotovo++; if (napredak) napredak(gotovo / n); return radnik(); });
  };
  var r = []; for (var i = 0; i < Math.min(ISTOVREMENO, n); i++) r.push(radnik());
  return Promise.all(r).then(function () { return new Blob(dijelovi, { type: d.mime }); });
}
/** Složi zip jedne radionice i spremi ga u ZNSn/<aktivnost>/. info = red iz zipKandidati (kljuc, datum, sifra, aktivnost, folderId). */
/** Više termina istog dana dijeli mapu (npr. A6/A7): svakom terminu pripadaju datoteke s njegovim brojem radionice. */
function zipFiltrirajDijeljenu(info, dat) {
  var rb = function (d) { return d.naziv.match(/Radionica\s*(\d+)(?:\s*-\s*(\d+))?/i); };
  var rasponi = [];
  dat.forEach(function (d) { var m = rb(d); if (m && m[2]) rasponi.push([+m[1], +m[2]]); });
  var uRasponu = function (x) { return rasponi.filter(function (r) { return x >= r[0] && x <= r[1]; })[0]; };
  var mr = String(info.kljuc).match(/-R(\d+)/), nosac = /^H-/.test(info.kljuc) && !mr;
  if (nosac) {
    var L = dat.filter(function (d) { var m = rb(d); return !m || !!m[2] || !!uRasponu(+m[1]); });
    return { dat: L, raspon: rasponi.length ? rasponi.map(function (r) { return r[0] + '-' + r[1]; }).join(', ') : '' };
  }
  if (mr && uRasponu(+mr[1])) { var r = uRasponu(+mr[1]); return { dat: [], ukljuceno: r[0] + '-' + r[1] }; }
  return { dat: dat.filter(function (d) { var m = rb(d); return m && !m[2] && mr && +m[1] === +mr[1]; }), raspon: '' };
}
function zipTermin(info, brojevi, n, javi, sviRedom, dijeljena) {
  javi = javi || function () {};
  return ZP.api('zipDatoteke', info.folderId).then(function (dat) {
    var raspon = '';
    if (dijeljena) { var fz = zipFiltrirajDijeljenu(info, dat); if (fz.ukljuceno) return { stanje: 'ukljuceno', naziv: 'u zipu Radionica ' + fz.ukljuceno }; dat = fz.dat; raspon = fz.raspon; }
    var sp = zipSpremnost(info, dat);
    if (!sp.ok && !sviRedom) return { stanje: 'nepotpuno', fali: sp.fali };
    var B = zipBaza(info, brojevi[info.kljuc], raspon), naziv = B.baza + '_' + B.ymd + '.zip', potpis = zipPotpis(dat);
    return ZP.api('zipCilj', n, B.sh.mapa, naziv, potpis).then(function (cilj) {
      if (cilj.postoji) return { stanje: 'postoji', naziv: naziv, url: cilj.url };
      var z = new JSZip(), imena = {}, brojac = {};
      var ulaz = dat.filter(function (d) { return d.vrsta !== 'kalendar' && d.vrsta !== 'zip'; });
      return ulaz.reduce(function (p, d, i) {
        return p.then(function () {
          javi('Preuzimam ' + (i + 1) + '/' + ulaz.length + ': ' + d.naziv, 0);
          return zipPreuzmi(d, function (x) { javi('Preuzimam ' + (i + 1) + '/' + ulaz.length + ': ' + d.naziv, x); });
        }).then(function (blob) {
          var f = new File([blob], d.naziv, { type: d.mime });
          if (d.vrsta === 'foto') return smanjiFoto(f, ZIP_FOTO).catch(function () { return { blob: blob, ext: ekstenzija(f, 'jpg') }; });
          if (d.vrsta === 'video') { javi('Smanjujem video: ' + d.naziv, 0); return smanjiVideo(f, function (x) { javi('Smanjujem video: ' + d.naziv, x); }, ZIP_VIDEO); }
          return { blob: blob, ext: (d.naziv.match(/\.([a-z0-9]+)$/i) || [, ''])[1] };
        }).then(function (r) {
          var ext = String(r.ext || '').toLowerCase(), ime;
          if (/^(A\.|UP\.|KV)/i.test(d.naziv)) ime = ext ? d.naziv.replace(/\.[a-z0-9]+$/i, '') + '.' + ext : d.naziv;
          else { var v = ZIP_VRSTA[d.vrsta] || 'DOKUMENT'; brojac[v] = (brojac[v] || 0) + 1; ime = B.baza + '_' + v + (brojac[v] > 1 ? ' ' + brojac[v] : '') + '_' + B.ymd + (ext ? '.' + ext : ''); }
          var k = 2, osn = ime; while (imena[ime.toLowerCase()]) ime = osn.replace(/(\.[a-z0-9]+)?$/i, ' (' + (k++) + ')$1');
          imena[ime.toLowerCase()] = 1;
          z.file(ime, r.blob);
        });
      }, Promise.resolve()).then(function () {
        javi('Pakiram ' + naziv, 0);
        return z.generateAsync({ type: 'blob', compression: 'STORE', mimeType: 'application/zip' });
      }).then(function (zip) {
        return ZP.predaj(null, cilj.folderId, naziv, zip, 'application/zip', null, function (x) { javi('Spremam ' + naziv + ' (' + mb(zip.size) + ')', x); })
          .then(function (r) { return ZP.api('zipGotov', r.id, potpis); })
          .then(function (g) { return { stanje: 'zipano', naziv: naziv, url: g.url, velicina: zip.size, fali: sp.fali }; });
      });
    });
  });
}
/** Kandidati za zip (keš 10 min). */
function zipKandidati(n, svjeze) {
  S.zipK = S.zipK || {};
  var k = S.zipK[n];
  if (!svjeze && k && Date.now() - k.t < 600000) return Promise.resolve(k.r);
  return ZP.api('zipKandidati', n).then(function (r) { S.zipK[n] = { t: Date.now(), r: r }; return r; });
}
/** Automatski zip kad je radionica potpuna (pozadinski, jednom po promjeni datoteka). */
function zipAuto(t) {
  S.zipAutoZadnje = S.zipAutoZadnje || {};
  if (!naMrezi() || S.zipAutoZadnje[t.kljuc] && Date.now() - S.zipAutoZadnje[t.kljuc] < 120000) return;
  S.zipAutoZadnje[t.kljuc] = Date.now();
  var z = znsZaDatum(t.datum), n = +String(z).replace(/\D/g, ''); if (!n) return;
  S.zipRed = (S.zipRed || Promise.resolve()).then(function () {
    return zipKandidati(n).then(function (K) {
      if (K.greska) return;
      var info = K.termini.filter(function (x) { return x.kljuc === String(t.kljuc); })[0];
      if (!info) return;
      var dij = K.termini.filter(function (x) { return x.folderId === info.folderId; }).length > 1;
      return zipTermin(info, zipBrojevi(K.termini), n, function (tx, x) { trakaObrade(tx, x || 0); }, false, dij).then(function (r) {
        trakaObrade();
        if (r.stanje === 'zipano') toast('Radionica je potpuna – zip spremljen u ' + K.naziv + ': ' + r.naziv, 4000);
      });
    }).catch(function (e) { trakaObrade(); console.warn('Zip:', e); });
  });
}
/** Aktivnost u eKoheziji prema mapi aktivnosti u ZNS zipovima. */
var EKO_AKT = [['A1', /^A\.1/, 'Edukacije OCD'], ['A2', /^A\.2/, 'Program aktivnog starenja'], ['A3', /^A\.6/, 'Individualna strucna savjetovanja'],
  ['A4', /^A\.7/, 'Informiranje info kutak'], ['KV', /^KV/, 'Komunikacija i vidljivost'], ['UP', /^UP/, 'Upravljanje projektom']];
/** Spaja zipove radionica u jedan zip po aktivnosti eKohezije; iznad 190 MB dijeli na dijelove. */
function zipEko(n, poruka) {
  poruka = poruka || function () {};
  return zipKandidati(n, true).then(function (K) {
    if (K.greska) throw new Error(K.greska);
    var Z = K.zipovi || {}, rez = [];
    return EKO_AKT.reduce(function (p, A) {
      return p.then(function () {
        var L = Object.keys(Z).filter(function (nm) { return A[1].test(Z[nm].mapa || ''); }).sort().map(function (nm) { return { naziv: nm, z: Z[nm] }; });
        if (!L.length) return;
        var dijelovi = [[]], vel = 0;
        L.forEach(function (x) { if (vel + x.z.velicina > ZIP_EKO_MAX && dijelovi[dijelovi.length - 1].length) { dijelovi.push([]); vel = 0; } dijelovi[dijelovi.length - 1].push(x); vel += x.z.velicina; });
        var prefiks = 'ZNS' + n + '_' + A[0] + '_';
        return ZP.api('zipObrisiPrefiks', n, 'Za eKoheziju', prefiks).then(function () {
          return dijelovi.reduce(function (p2, D, di) {
            return p2.then(function () {
              var naziv = prefiks + A[2] + (dijelovi.length > 1 ? ' (dio ' + (di + 1) + ' od ' + dijelovi.length + ')' : '') + '.zip', z = new JSZip();
              return D.reduce(function (p3, x, xi) {
                return p3.then(function () {
                  poruka(naziv + ' · ' + (xi + 1) + '/' + D.length + ' · ' + x.naziv);
                  return zipPreuzmi({ tid: x.z.id, velicina: x.z.velicina, mime: 'application/zip' });
                }).then(function (b) { z.file(x.z.mapa + '/' + x.naziv, b); });
              }, Promise.resolve()).then(function () { return z.generateAsync({ type: 'blob', compression: 'STORE', mimeType: 'application/zip' }); })
                .then(function (blob) {
                  return ZP.api('zipCilj', n, 'Za eKoheziju', naziv, '').then(function (c) {
                    return ZP.predaj(null, c.folderId, naziv, blob, 'application/zip', null, function (x) { poruka('Spremam ' + naziv + ' (' + mb(blob.size) + ') ' + Math.round(x * 100) + ' %'); });
                  }).then(function (r) { return ZP.api('zipGotov', r.id, 'zzbs-eko'); }).then(function (g) { rez.push({ naziv: naziv, url: g.url, velicina: blob.size, radionica: D.length }); });
                });
            });
          }, Promise.resolve());
        });
      });
    }, Promise.resolve()).then(function () { return { rez: rez, mapa: K.naziv }; });
  });
}
function zipCrtaj() {
  var el = $('#pgZip'); if (!el) return;
  var n = S.ekoZns || 2, Z = (S.zipRez || {})[n];
  var h = '<h3>Zip po radionicama – ZNS' + n + '</h3><p class="muted small">Kad je radionica potpuna, aplikacija sama komprimira fotografije i video i složi jedan zip po radionici, imenovan po shemi (npr. A.2.1.b_Ciklus 3_Radionica 2_INF Napredni_20261014.zip). Zip se sprema na Majin Disk u APLIKACIJA › „ZNS' + n + ' (od – do)” › mapa aktivnosti. Izvorne datoteke se ne mijenjaju.</p>' +
    '<p class="muted small">eKohezija prima zip do 200 MB: video se smanjuje na 640 px (oko 4–5 MB po minuti), fotografije na 1600 px. „Zip za eKoheziju” spaja zipove radionica u jedan zip po aktivnosti (A1, A2, A3, A4, KV, UP); ako bi bio veći od 190 MB, dijeli se na dijelove.</p>' +
    '<div class="btnrow"><button type="button" class="btn gold sm" id="zipBtn">' + (S.zipRadi ? 'Zaustavi' : 'Složi zipove za ZNS' + n) + '</button>' +
    '<button type="button" class="btn ghost sm" id="zipEkoBtn"' + (S.zipRadi ? ' disabled' : '') + '>Zip za eKoheziju (po aktivnosti)</button></div><div id="zipNapr" class="small muted">' + esc(S.zipPoruka || '') + '</div>' +
    ((S.zipEkoRez || {})[n] ? '<ul class="small">' + S.zipEkoRez[n].map(function (x) { return '<li><a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(x.naziv) + '</a> · ' + mb(x.velicina) + ' · ' + x.radionica + ' radionica</li>'; }).join('') + '</ul>' : '');
  if (Z) {
    var gr = function (st) { return Z.filter(function (x) { return x.r.stanje === st; }); };
    var zip = gr('zipano'), pos = gr('postoji').concat(gr('ukljuceno')), nep = gr('nepotpuno'), gre = gr('greska');
    h += '<div class="chips"><span class="chip ok">Novih zipova: ' + zip.length + '</span><span class="chip">Već složeno: ' + pos.length + '</span><span class="chip warn">Nepotpune: ' + nep.length + '</span>' + (gre.length ? '<span class="chip bad">Greške: ' + gre.length + '</span>' : '') + '</div>';
    if (nep.length) h += '<details><summary class="small"><b>Nepotpune radionice (nisu zipane)</b></summary><ul class="small">' + nep.map(function (x) { return '<li>' + esc(lijepDatum(x.t.datum) + ' · ' + x.t.aktivnost) + ' – nedostaje: ' + esc(x.r.fali.join(', ')) + '</li>'; }).join('') + '</ul></details>';
    if (gre.length) h += '<details open><summary class="small"><b>Greške</b></summary><ul class="small">' + gre.map(function (x) { return '<li>' + esc(lijepDatum(x.t.datum) + ' · ' + x.t.aktivnost) + ' – ' + esc(x.r.poruka) + '</li>'; }).join('') + '</ul></details>';
    if (zip.length) h += '<details><summary class="small"><b>Složeni zipovi</b></summary><ul class="small">' + zip.map(function (x) { return '<li><a href="' + esc(x.r.url) + '" target="_blank" rel="noopener">' + esc(x.r.naziv) + '</a> · ' + mb(x.r.velicina) + '</li>'; }).join('') + '</ul></details>';
  }
  el.innerHTML = h;
  $('#zipEkoBtn').onclick = function () {
    S.zipRadi = true; zipCrtaj();
    var por = function (tx) { S.zipPoruka = tx; var x = $('#zipNapr'); if (x) x.textContent = tx; };
    zipEko(n, por).then(function (r) { S.zipEkoRez = S.zipEkoRez || {}; S.zipEkoRez[n] = r.rez; por('Gotovo: ' + r.rez.length + ' zip(ova) u ' + r.mapa + ' › Za eKoheziju.'); })
      .catch(function (e) { por('Greška: ' + e.message); }).then(function () { S.zipRadi = false; zipCrtaj(); });
  };
  $('#zipBtn').onclick = function () { if (S.zipRadi) { S.zipStop = true; S.zipPoruka = 'Zaustavljam nakon trenutne radionice…'; zipCrtaj(); } else zipZns(n); };
}
function zipZns(n) {
  S.zipRadi = true; S.zipStop = false; S.zipRez = S.zipRez || {}; S.zipRez[n] = [];
  var poruka = function (tx) { S.zipPoruka = tx; var x = $('#zipNapr'); if (x) x.textContent = tx; };
  zipCrtaj();
  return zipKandidati(n, true).then(function (K) {
    if (K.greska) throw new Error(K.greska);
    var br = zipBrojevi(K.termini), L = K.termini.filter(function (x) { return x.datum >= K.od && x.datum <= K.do; });
    var poMapi = {}; K.termini.forEach(function (x) { poMapi[x.folderId] = (poMapi[x.folderId] || 0) + 1; });
    return L.reduce(function (p, info, i) {
      return p.then(function () {
        if (S.zipStop) return;
        var oznaka = (i + 1) + '/' + L.length + ' · ' + lijepDatum(info.datum) + ' · ' + info.aktivnost;
        poruka(oznaka);
        return zipTermin(info, br, n, function (tx, x) { poruka(oznaka + ' · ' + tx + (x ? ' ' + Math.round(x * 100) + ' %' : '')); }, false, poMapi[info.folderId] > 1)
          .catch(function (e) { return { stanje: 'greska', poruka: e.message }; })
          .then(function (r) { S.zipRez[n].push({ t: info, r: r }); if (r.stanje !== 'postoji' && r.stanje !== 'ukljuceno') zipCrtaj(); });
      });
    }, Promise.resolve()).then(function () { poruka((S.zipStop ? 'Zaustavljeno. ' : 'Gotovo. ') + 'Mapa: ' + K.naziv); });
  }).catch(function (e) { poruka(/Nepoznata akcija/.test(e.message) ? 'Zipanje će raditi kad se objavi nova verzija API-ja.' : 'Greška: ' + e.message); })
    .then(function () { S.zipRadi = false; zipCrtaj(); });
}

/* ═══ 2. KOMUNIKACIJA I VIDLJIVOST ═══════════════════════════════════ */
function pocetnaVidljivost() {
  S.naPromjenuReda = null;
  var app = $('#app');
  app.innerHTML = '<div class="naslovTaba"><h2>Komunikacija i vidljivost</h2></div>' +
    '<div class="btnrow"><button class="btn gold" id="vNovi">' + I.plus + 'Novi element</button><button class="btn primary" id="vKvBtn">' + I.izv + 'Obveze i ishod 5</button></div>' +
    '<div class="card hidden" id="vKv"></div>' +
    '<div class="card" id="vCilj"><h3>Ciljevi iz prijavnog obrasca (' + new Date().getFullYear() + '.)</h3><div class="spinner"></div></div>' +
    '<div class="card" id="vRed"><h3>Zadnje spremljeno s mobitela</h3><div class="spinner"></div></div>';
  $('#vNovi').onclick = function () { noviVidljivost(); };
  $('#vKvBtn').onclick = function () { kvPregled(); };
  var crtaj = function () {
    sKesom('kv_zapisi', 'kvZapisi', []).then(function (zap) {
      if (!$('#vKv')) return;
      var R = kvIzracun(zap, projGodina(danas()));
      var isp = R.ishod.filter(function (x) { return x.st === 'ok' || x.st === 'gold'; }).length;
      var kasni = R.ishod.filter(function (x) { return x.st === 'warn' || x.st === 'bad'; }).map(function (x) { return x.it.kratko + ' ' + x.broj + '/' + x.ocek; });
      $('#vKv').innerHTML = '<h3>' + R.g + '. projektna godina · stanje</h3><div class="chips">' +
        '<span class="chip ' + (kasni.length ? 'warn' : 'ok') + '">Ishod 5: ' + isp + '/' + R.ishod.length + ' u roku</span>' +
        '<span class="chip ' + (R.nedostaje.length ? 'warn' : 'ok') + '">Nedostaje dokaza: ' + R.nedostaje.length + '</span>' +
        '<span class="chip ' + (R.partneri.every(function (x) { return x.broj; }) ? 'ok' : 'warn') + '">Partneri s objavom: ' + R.partneri.filter(function (x) { return x.broj; }).length + '/' + R.partneri.length + '</span>' +
        '<span class="chip">Sastanci: ' + R.sast.length + '</span></div>' +
        (kasni.length ? '<p class="muted small">Kasni (do danas treba): ' + esc(kasni.join(' · ')) + '</p>' : '');
      $('#vKv').classList.remove('hidden');
    }).catch(function () {});
    sKesom('vid_pregled', 'vidljivostPregled', [new Date().getFullYear()]).then(function (p) {
      if (S.tab !== 'vidljivost' || !$('#vCilj')) return;
      $('#vCilj').innerHTML = '<h3>Ciljevi iz prijavnog obrasca (' + new Date().getFullYear() + '.)</h3>' + p.map(function (k) {
        var kk = KATEGORIJE.filter(function (x) { return x.id === k.id; })[0];
        var cilj = Math.max(Number(k.cilj) || 0, kk ? kk.cilj : 0);
        var post = cilj ? Math.min(100, Math.round(k.broj / cilj * 100)) : 0;
        return '<button type="button" class="cilj" data-vkat="' + esc(k.id) + '" title="Prikaži spremljene datoteke"><span>' + esc(k.naziv) + '</span><b>' + k.broj + (cilj ? ' / ' + cilj : '') + ' ' + I.desno + '</b>' +
          (cilj ? '<div class="bar" style="grid-column:1/3"><i style="width:' + post + '%"></i></div>' : '') + '</button>';
      }).join('') + '<p class="muted small">Dodirnite vrstu za popis spremljenih datoteka. Plakati i letci broje se po komadu. Brojke se osvježavaju kad je mobitel na internetu.</p>';
      $$('#vCilj [data-vkat]').forEach(function (b) { b.onclick = function () { popisVidljivosti(b.getAttribute('data-vkat'), new Date().getFullYear()); }; });
    }).catch(function (e) { if ($('#vCilj')) $('#vCilj').innerHTML = '<h3>Ciljevi iz prijavnog obrasca</h3><p class="muted">' + esc(e.message) + '</p>'; });
    redZa(function (q) { return q.tip === 'vidljivost'; }).then(function (red) {
      if (!$('#vRed')) return;
      red = red.slice(-12).reverse();
      $('#vRed').innerHTML = '<h3>Zadnje spremljeno s mobitela</h3>' + (red.length ? '<ul class="popis">' + red.map(function (q) {
        var k = KATEGORIJE.filter(function (x) { return x.id === q.z.kategorija; })[0];
        q.naziv = q.z.datum + ' · ' + (k ? k.naziv : '') + ' · ' + (q.z.naslov || q.z.organizacija || '');
        return stavkaRedaHtml(I.galerija, q);
      }).join('') + '</ul>' : '<p class="muted">Ništa još nije spremljeno.</p>');
      $$('#vRed [data-ponovi]').forEach(function (b) { b.onclick = function () { ponovi(b.getAttribute('data-ponovi')); }; });
      $$('#vRed [data-makni]').forEach(function (b) { b.onclick = function () { makniIzReda(b.getAttribute('data-makni')); }; });
    });
  };
  S.osvjezi = crtaj; S.naPromjenuReda = crtaj;
  crtaj();
}

/** Popis datoteka spremljenih pod vrstom vidljivosti (2. Vidljivost / <vrsta>) – naziv, datum, poveznica na Drive. */
function popisVidljivosti(katId, godina) {
  S.naPromjenuReda = null; S.osvjezi = null;
  var k = KATEGORIJE.filter(function (x) { return x.id === katId; })[0] || { naziv: katId, dulje: katId };
  $('#app').innerHTML = '<button class="btn link back" id="natrag">' + I.lijevo + 'Natrag</button><h2>' + esc(k.dulje) + '</h2>' +
    '<div class="mjesec"><button class="iconbtn" id="gPrev" aria-label="Prethodna godina">' + I.lijevo + '</button><b>' + (godina ? godina + '.' : 'Sve godine') + '</b>' +
    '<button class="iconbtn" id="gNext" aria-label="Sljedeća godina">' + I.desno + '</button></div>' +
    '<div id="vpSad"><div class="spinner"></div></div>' +
    '<div class="btnrow one"><button class="btn ghost" id="gSve">' + (godina ? 'Prikaži sve godine' : 'Samo ' + new Date().getFullYear() + '.') + '</button></div>';
  $('#natrag').onclick = pocetnaVidljivost;
  var g0 = godina || new Date().getFullYear();
  $('#gPrev').onclick = function () { popisVidljivosti(katId, g0 - 1); };
  $('#gNext').onclick = function () { popisVidljivosti(katId, g0 + 1); };
  $('#gSve').onclick = function () { popisVidljivosti(katId, godina ? 0 : new Date().getFullYear()); };
  sKesom('vid_dat_' + katId + '_' + (godina || 'sve'), 'vidljivostDatoteke', [katId, godina || 0], true).then(function (r) {
    if (!$('#vpSad')) return;
    var dat = r.datoteke || [], zap = r.zapisi || [];
    var ukupnoKom = zap.reduce(function (s, z) { return s + (Number(z.brojKomada) || 0); }, 0);
    var html = '<div class="card"><h3>Datoteke (' + dat.length + ')</h3>' + (dat.length ? '<ul class="popis">' + dat.map(function (d) {
      var ik = /^image\//.test(d.mime || '') ? I.galerija : /^video\//.test(d.mime || '') ? I.video : /pdf/.test(d.mime || '') ? I.lista : I.mapa;
      return '<li><span class="ph">' + ik + '</span><span class="ime"><a href="' + esc(d.url) + '" target="_blank" rel="noopener">' + esc(d.naziv) + '</a>' +
        '<br><span class="muted small">' + (d.datum ? esc(lijepDatum(d.datum)) : '') + (d.velicina ? ' · ' + mb(d.velicina) : '') + '</span></span></li>';
    }).join('') + '</ul>' : '<p class="muted">Pod ovom vrstom još nema spremljenih datoteka' + (godina ? ' za ' + godina + '.' : '') + '.</p>') +
      (r.folderUrl ? '<div class="btnrow one"><a class="btn ghost" href="' + esc(r.folderUrl) + '" target="_blank" rel="noopener">' + I.mapa + 'Otvori mapu na Driveu</a></div>' : '') +
      (r.mapa ? '<p class="muted small">Mapa: ' + esc(r.mapa) + '</p>' : '') + '</div>';
    if (zap.length) html += '<div class="card"><h3>Zapisi u evidenciji (' + zap.length + ')' + (k.brojKomada ? ' · ukupno ' + ukupnoKom + ' kom.' : '') + '</h3><ul class="popis">' + zap.map(function (z) {
      return '<li><span class="ime"><b>' + (z.datum ? esc(kratkiDatum(z.datum)) : '') + '</b> ' + esc([z.kanal, z.organizacija, z.naslov].filter(Boolean).join(' · ')) +
        (z.brojKomada ? ' · <b>' + esc(z.brojKomada) + ' kom.</b>' : '') + (z.poveznica ? ' · <a href="' + esc(z.poveznica) + '" target="_blank" rel="noopener">poveznica</a>' : '') + '</span></li>';
    }).join('') + '</ul></div>';
    $('#vpSad').innerHTML = html;
  }).catch(function (e) {
    if ($('#vpSad')) $('#vpSad').innerHTML = '<div class="obavijest bad">' + esc(/Nepoznata akcija/.test(e.message) ? 'Poslužitelj još nema ovu mogućnost – potrebno je objaviti novu verziju API-ja (Apps Script).' : e.message) + '</div>';
  });
}

function noviVidljivost(pre) {
  pre = pre || {};
  S.naPromjenuReda = null; S.snimke = {};
  var V = { kategorija: '', datum: danas(), kanal: '', organizacija: '', naslov: '', opis: '', poveznica: '', brojKomada: '', doseg: '', datoteke: [], rucno: {} };
  S.vid = V;
  var app = $('#app');
  app.innerHTML = '<button class="btn link back" id="natrag">' + I.lijevo + 'Natrag</button><h2>Novi element vidljivosti</h2>' +
    '<div class="card"><label class="polje" for="vGlas">Recite gdje je objavljeno i kako spremiti</label>' +
    '<div class="glas"><textarea class="unos" id="vGlas" placeholder="Npr. „Danas objava na Facebooku Matice umirovljenika, poziv na radionice, spremi kao poziv na prijavu”"></textarea>' + gumbMic('vGlas', true) + '</div>' +
    '<p class="muted small">Iz izgovorenog se popunjavaju polja ispod – sve možete i ručno ispraviti.</p></div>' +
    '<div class="card"><label class="polje">Vrsta</label><div class="kat" id="vKat">' + KATEGORIJE.map(function (k) {
      return '<button type="button" data-k="' + k.id + '">' + esc(k.naziv) + (k.cilj ? '<span class="muted">cilj ' + k.cilj + '/god.</span>' : '') + '</button>';
    }).join('') + '</div>' +
    '<label class="polje" for="vAkt">Aktivnost projekta (naziv datoteke)</label><select class="unos" id="vAkt"><option value="">– općenito o projektu –</option></select>' +
    '<div class="dvoje"><div><label class="polje" for="vDatum">Datum</label><input class="unos" type="date" id="vDatum"></div>' +
    '<div><label class="polje" for="vKanal">Kanal</label><input class="unos" id="vKanal" list="vKanali" placeholder="FB, IG, Web…"><datalist id="vKanali"></datalist></div></div>' +
    '<label class="polje" for="vOrg">Gdje / kod koga (organizacija, stranica, mjesto)</label><input class="unos" id="vOrg" list="vOrgL" placeholder="npr. Matica umirovljenika Hrvatske">' +
    '<datalist id="vOrgL">' + POZNATE_ORG.map(function (o) { return '<option value="' + esc(o) + '">'; }).join('') + '</datalist>' +
    '<label class="polje" for="vNaslov">Naslov (naziv datoteke)</label><input class="unos" id="vNaslov" placeholder="npr. Poziv na prijavu">' +
    '<div id="vKomadi" class="hidden"><label class="polje" for="vBroj" id="vBrojLbl">Broj komada</label><input class="unos" type="number" min="1" id="vBroj"></div>' +
    '<label class="polje" for="vDoseg">Doseg – broj pregleda ili dosegnutih osoba (neobavezno)</label><input class="unos" type="number" min="0" id="vDoseg">' +
    '<label class="polje" for="vLink">Poveznica (ako postoji)</label><input class="unos" type="url" id="vLink" placeholder="https://…">' +
    '<label class="polje" for="vOpis">Opis</label><div class="glas"><textarea class="unos" id="vOpis"></textarea>' + gumbMic('vOpis', true) + '</div>' +
    '<p class="muted small" id="vNaziv"></p></div>' +
    '<div class="card sekcija" id="vDokaz"><div class="glava"><span class="ikona">' + I.galerija + '</span><div class="t"><h3>Dokaz</h3><div class="muted">Snimka zaslona, fotografija plakata, video, PDF</div></div></div>' +
    '<div class="chips" id="vTreba"></div>' +
    '<ul class="popis" id="vDat"></ul><div class="btnrow"><button class="btn primary" id="vKamera">' + I.foto + 'Fotografiraj</button><button class="btn ghost" id="vGalerija">' + I.galerija + 'Galerija</button></div>' +
    '<div class="btnrow one"><button class="btn ghost" id="vRacun">' + I.lista + 'Dodaj račun dobavljača (PDF ili foto)</button></div>' + SAVJET_ISPUSTANJA + '</div>' +
    '<div class="btnrow one"><button class="btn gold" id="vSpremi">Spremi u Vidljivost</button></div>';
  $('#natrag').onclick = pre.kategorija ? function () { kvPregled(); } : pocetnaVidljivost;
  $('#vDatum').value = V.datum;
  V.akt = null;
  var AKT_OPC = [];
  function puniAktivnosti() {
    var d = V.datum || danas();
    Promise.all([terminiMjeseca(d.slice(0, 7)).catch(function () { return []; }), sKesom('aktivnosti_prijave', 'aktivnostiPrijave', []).catch(function () { return []; })]).then(function (r) {
      if (!$('#vAkt')) return;
      var dan = r[0].filter(function (t) { return t.datum === d; }), vid = {};
      AKT_OPC = [];
      dan.forEach(function (t) { AKT_OPC.push({ k: 'T|' + t.kljuc, sifra: t.sifra, naziv: t.aktivnost || t.kratko, kljuc: t.kljuc, opis: t.pocetak + ' ' + (t.kratko || t.aktivnost) + ' · ' + t.lokacija }); });
      r[0].concat(r[1]).forEach(function (a) {
        var nz = a.aktivnost || a.kratko; if (!a.sifra || !nz || vid[a.sifra + nz]) return; vid[a.sifra + nz] = 1;
        AKT_OPC.push({ k: 'A|' + a.sifra + '|' + nz, sifra: a.sifra, naziv: nz, opis: a.sifra + ' ' + nz });
      });
      var sel = V.akt ? V.akt.k : $('#vAkt').value;
      $('#vAkt').innerHTML = '<option value="">– općenito o projektu –</option>' +
        (dan.length ? '<optgroup label="Termini ' + esc(kratkiDatum(d)) + '">' + AKT_OPC.filter(function (o) { return o.kljuc; }).map(function (o) { return '<option value="' + esc(o.k) + '">' + esc(o.opis) + '</option>'; }).join('') + '</optgroup>' : '') +
        '<optgroup label="Aktivnosti">' + AKT_OPC.filter(function (o) { return !o.kljuc; }).sort(function (a, b) { return a.sifra.localeCompare(b.sifra); }).map(function (o) { return '<option value="' + esc(o.k) + '">' + esc(o.opis) + '</option>'; }).join('') + '</optgroup>';
      if (sel) $('#vAkt').value = sel;
    });
  }
  function odaberiAkt(k) {
    V.akt = AKT_OPC.filter(function (o) { return o.k === k; })[0] || null;
    if ($('#vAkt').value !== (V.akt ? V.akt.k : '')) $('#vAkt').value = V.akt ? V.akt.k : '';
    nazivPregled();
  }
  function aktTekst() { return V.akt ? V.akt.sifra + ' ' + V.akt.naziv : ''; }
  $('#vAkt').onchange = function () { V.rucno.akt = true; odaberiAkt($('#vAkt').value); };
  $('#vDatum').addEventListener('change', puniAktivnosti);
  puniAktivnosti();
  V.aktTekst = aktTekst;
  var polja = { kanal: '#vKanal', organizacija: '#vOrg', naslov: '#vNaslov', brojKomada: '#vBroj', poveznica: '#vLink', datum: '#vDatum', opis: '#vOpis', doseg: '#vDoseg' };
  Object.keys(polja).forEach(function (k) { $(polja[k]).addEventListener('input', function () { V[k] = $(polja[k]).value; V.rucno[k] = true; nazivPregled(); }); });
  $$('#vKat button').forEach(function (b) { b.onclick = function () { V.rucno.kategorija = true; odaberiKat(b.getAttribute('data-k')); }; });
  $('#vGlas').addEventListener('input', function () { protumaci($('#vGlas').value); });
  $('#vKamera').onclick = function () { odaberi('image/*', true, false, dodajDokaz); };
  $('#vGalerija').onclick = function () { odaberi('image/*,video/*,application/pdf', false, true, dodajDokaz); };
  $('#vRacun').onclick = function () { odaberi('application/pdf,image/*', false, true, function (f) { dodajDokaz(f, 'racun'); }); };
  $('#vSpremi').onclick = spremiVidljivost;
  zonaIspustanja($('#vDokaz'), function (f) { dodajDokaz(f); });
  V.dodajDokaz = function (f) { dodajDokaz(f); };
  vezivoMic();
  $('#vGlas').addEventListener('change', crtajDokaze); $('#vOpis').addEventListener('change', crtajDokaze);

  function odaberiKat(id) {
    V.kategorija = id;
    var k = KATEGORIJE.filter(function (x) { return x.id === id; })[0];
    $$('#vKat button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-k') === id); });
    $('#vKanali').innerHTML = (k ? k.kanali : []).map(function (c) { return '<option value="' + esc(c) + '">'; }).join('');
    if (k && k.kanali.length === 1 && !V.rucno.kanal) { V.kanal = k.kanali[0]; $('#vKanal').value = V.kanal; }
    $('#vKomadi').classList.toggle('hidden', !(k && k.brojKomada));
    $('#vBrojLbl').textContent = id === 'letci' ? 'Broj podijeljenih letaka (cilj ' + k.cilj + ' godišnje)' : 'Broj komada';
    nazivPregled();
  }
  function postavi(k, v) { if (v == null || v === '' || V.rucno[k]) return; V[k] = v; $(polja[k]).value = v; }
  function protumaci(tx) {
    var r = parsirajGlas(tx);
    if (r.kategorija && !V.rucno.kategorija) odaberiKat(r.kategorija);
    ['kanal', 'organizacija', 'naslov', 'brojKomada', 'poveznica', 'datum'].forEach(function (k) { postavi(k, r[k]); });
    if (!V.rucno.opis) { V.opis = tx; $('#vOpis').value = tx; }
    if (!V.rucno.akt) {
      var t = ' ' + norm(tx) + ' ';
      var nadjen = AKT_OPC.filter(function (o) {
        var rij = norm(o.naziv).split(/[^a-z0-9]+/).filter(function (w) { return w.length > 4 && ['radionice', 'savjetovanje', 'aktivnosti'].indexOf(w) < 0; });
        return rij.length && rij.some(function (w) { return t.indexOf(w.slice(0, 6)) >= 0; });
      });
      nadjen.sort(function (a, b) { return (b.kljuc ? 1 : 0) - (a.kljuc ? 1 : 0); });
      if (nadjen[0]) odaberiAkt(nadjen[0].k);
    }
    nazivPregled();
  }
  function nazivPregled() {
    var d = [V.datum || danas(), dio(V.kanal || 'Ostalo')];
    if (V.organizacija) d.push(dio(V.organizacija));
    var k = KATEGORIJE.filter(function (x) { return x.id === V.kategorija; })[0];
    if (V.akt) d.push(dio(aktTekst()));
    if (V.naslov || !V.akt) d.push(dio(V.naslov || (k ? k.naziv : 'Vidljivost')));
    trebaPregled();
    $('#vNaziv').innerHTML = 'Spremit će se u <b>2. Vidljivost / ' + esc(k ? k.dulje : '…') + '</b> kao<br><b>' + esc(d.join('_')) + '_01.jpg</b>';
  }
  function trebaPregled() {
    var tr = DOKAZI[V.kategorija] || [];
    if (!$('#vTreba')) return;
    var foto = V.datoteke.filter(function (d) { return d.uloga !== 'racun'; }).length, rac = V.datoteke.some(function (d) { return d.uloga === 'racun'; });
    $('#vTreba').innerHTML = tr.length ? '<span class="chip">Za dokaz treba:</span>' + tr.map(function (t) {
      var ok = t === 'poveznica' ? !!(V.poveznica || '').trim() : t === 'racun' ? rac : foto > 0;
      return '<span class="chip ' + (ok ? 'ok' : t === 'racun' ? 'gold' : 'warn') + '">' + (ok ? '✓ ' : '') + esc(DOKAZ_NAZIV[t]) + (t === 'racun' && !ok ? ' (jednom po narudžbi)' : '') + '</span>';
    }).join('') : '';
  }
  function dio(s) { return String(s || '').trim().replace(/[\\\/:*?"<>|#%\[\]]+/g, '').replace(/\s+/g, '_').slice(0, 60); }
  function dodajDokaz(files, uloga) {
    files.forEach(function (f) {
      var slika = /^image\//.test(f.type), video = /^video\//.test(f.type);
      uObradu(video ? 'Smanjujem video' : slika ? 'Smanjujem fotografiju' : 'Pripremam datoteku', function (napredak) {
        return Promise.all([thumbnail(f), slika ? smanjiFoto(f) : video ? smanjiVideo(f, napredak) : Promise.resolve({ blob: f, mime: f.type || 'application/octet-stream', ext: ekstenzija(f, 'bin') })]).then(function (r) {
          V.datoteke.push({ ime: f.name, blob: r[1].blob, mime: r[1].mime, ext: r[1].ext, velicina: r[1].blob.size, thumb: r[0], uloga: uloga || 'dokaz' });
          if (S.vid === V) crtajDokaze();
        });
      });
    });
  }
  function crtajDokaze() {
    var sve = V.datoteke.slice();
    Object.keys(S.snimke).forEach(function (k) { sve.push({ ime: 'Glasovna bilješka', velicina: S.snimke[k].size, glas: k }); });
    $('#vDat').innerHTML = sve.map(function (d, i) {
      return '<li>' + (d.thumb ? '<img class="th" src="' + d.thumb + '">' : '<span class="ph">' + (d.glas ? I.mic : I.lista) + '</span>') +
        '<span class="ime">' + esc(d.ime) + (d.uloga === 'racun' ? ' <span class="chip gold">račun</span>' : '') + '<br><span class="muted small">' + mb(d.velicina) + '</span></span>' +
        '<button class="x" data-i="' + i + '" data-g="' + (d.glas || '') + '">' + I.x + '</button></li>';
    }).join('');
    $$('#vDat .x').forEach(function (b) {
      b.onclick = function () { if (b.getAttribute('data-g')) delete S.snimke[b.getAttribute('data-g')]; else V.datoteke.splice(+b.getAttribute('data-i'), 1); crtajDokaze(); };
    });
    trebaPregled();
  }
  if (pre.kategorija) { V.rucno.kategorija = true; odaberiKat(pre.kategorija); }
  if (pre.naslov) { V.naslov = pre.naslov; V.rucno.naslov = true; $('#vNaslov').value = pre.naslov; }
  if (pre.racun) toast('Priložite račun dobavljača gumbom „Dodaj račun dobavljača”.', 4000);
  nazivPregled();
}

function spremiVidljivost() {
  var V = S.vid;
  if (S.uObradi) { toast('Pričekajte – još smanjujem priložene datoteke…'); S.obrada.then(function () { if (S.vid === V) spremiVidljivost(); }); return; }
  if (!V.kategorija) { toast('Odaberite vrstu (npr. Društvene mreže, Plakati…).'); return; }
  var kat = KATEGORIJE.filter(function (x) { return x.id === V.kategorija; })[0];
  if (kat && kat.obavezanBroj && !(Number(V.brojKomada) > 0)) { toast('Upišite broj podijeljenih letaka.'); if ($('#vBroj')) $('#vBroj').focus(); return; }
  var glasovi = Object.keys(S.snimke).map(function (k) { return S.snimke[k]; });
  if (!V.datoteke.length && !glasovi.length && !V.poveznica && !confirm('Niste priložili nijedan dokaz (snimku zaslona, fotografiju). Ipak spremiti?')) return;
  var dat = V.datoteke.map(function (d) { return { ime: d.ime, blob: d.blob, mime: d.mime, ext: d.ext, velicina: d.velicina, uloga: d.uloga || 'dokaz' }; });
  var brFoto = V.datoteke.filter(function (d) { return d.uloga !== 'racun'; }).length, brRac = V.datoteke.length - brFoto;
  glasovi.forEach(function (g) { dat.push({ ime: 'glasovna bilješka', blob: g, mime: g.type || 'audio/webm', ext: /mp4/.test(g.type) ? 'm4a' : 'webm', velicina: g.size }); });
  var z = { kategorija: V.kategorija, datum: V.datum || danas(), kanal: V.kanal.trim(), organizacija: V.organizacija.trim(), naslov: [V.aktTekst ? V.aktTekst() : '', V.naslov.trim()].filter(Boolean).join(' ') || (kat ? kat.naziv : ''),
    napomena: V.akt ? 'Aktivnost: ' + V.aktTekst() + (V.akt.kljuc ? ' (termin ' + V.akt.kljuc + ')' : '') : '',
    doseg: V.doseg ? Number(V.doseg) : '', dokazi: 'foto:' + brFoto + ';racun:' + brRac + ';poveznica:' + (V.poveznica.trim() ? 1 : 0),
    opis: (V.opis || '').trim() + (glasovi.length ? '\n[priložena glasovna bilješka]' : ''), poveznica: V.poveznica.trim(), brojKomada: V.brojKomada ? Number(V.brojKomada) : '' };
  var thumb = (V.datoteke.filter(function (d) { return d.thumb; })[0] || {}).thumb || '';
  ZP.uRed({ tip: 'vidljivost', z: z, datoteke: dat, thumb: thumb, ime: z.naslov || z.organizacija, velicina: dat.reduce(function (s, d) { return s + d.velicina; }, 0) }).then(function () {
    S.snimke = {};
    toast(naMrezi() ? 'Spremljeno – šaljem na Drive.' : 'Spremljeno na mobitel – poslat će se kad bude interneta.', 3500);
    ZP.kesSpremi('kv_zapisi', null).catch(function () {});
    pocetnaVidljivost();
  }).catch(greska);
}

/** Iz izgovorenog teksta prepoznaje vrstu, kanal, organizaciju, naslov, broj komada, datum, poveznicu. */
function parsirajGlas(tx) {
  var t = ' ' + norm(tx) + ' ', r = {};
  var ima = function (re) { return re.test(t); };
  if (ima(/sastan|kvartaln/)) r.kategorija = 'sastanak';
  else if (ima(/jumbo|city ?light|billboard|vanjsk/)) r.kategorija = 'vanjsko';
  else if (ima(/roll ?-?up|rolap|banner/)) r.kategorija = 'rollup';
  else if (ima(/\bvideo|snimk|reel|klip/)) r.kategorija = 'video';
  else if (ima(/plakat/)) r.kategorija = 'plakati';
  else if (ima(/letak|letk|letc/)) r.kategorija = 'letci';
  else if (ima(/facebook|fejs|\bfb\b|instagram|insta|tik ?tok|twitter|whatsapp|drustven|\bstory|\bstori/)) r.kategorija = 'drustvene';
  else if (ima(/portal|clanak|clank|novin|\bradij?[ua]?\b|televizij|\btv\b|medij|kronik/)) r.kategorija = 'mediji';
  else if (ima(/esf|europsk|potpor/) && ima(/web|stranic|www/)) r.kategorija = 'web_esf';
  else if (ima(/\bweb|mrezn\w* stranic|www|stranic/)) r.kategorija = 'web';
  else if (ima(/dogadanj|predstavljanj|konferencij|potpisivanj|svecan/)) r.kategorija = 'dogadjanja';

  if (ima(/facebook|fejs|\bfb\b/)) r.kanal = 'FB';
  else if (ima(/instagram|insta/)) r.kanal = 'IG';
  else if (ima(/tik ?tok/)) r.kanal = 'TikTok';
  else if (ima(/youtube|jutjub/)) r.kanal = 'YouTube';
  else if (ima(/twitter|\bx\b/)) r.kanal = 'X';
  else if (ima(/whatsapp|vocap/)) r.kanal = 'WhatsApp';
  else if (ima(/portal/)) r.kanal = 'Portal';
  else if (ima(/\bradij?[ua]?\b/)) r.kanal = 'Radio';
  else if (ima(/novin|kronik/)) r.kanal = 'Novine';
  else if (ima(/jumbo/)) r.kanal = 'Jumbo plakat';
  else if (ima(/city ?light/)) r.kanal = 'City light';
  else if (ima(/plakat/)) r.kanal = 'Plakat';
  else if (ima(/letak|letk|letc/)) r.kanal = 'Letak';
  else if (ima(/\bweb|stranic|www/)) r.kanal = 'Web';

  // organizacija: najprije poznata imena (i padežni oblici – usporedba po korijenu riječi)
  var korijen = function (s) { return norm(s).split(/\s+/).map(function (w) { return w.slice(0, Math.max(4, w.length - 2)); }); };
  POZNATE_ORG.some(function (o) {
    var k = korijen(o);
    if (k.every(function (w) { return t.indexOf(' ' + w) >= 0; })) { r.organizacija = o; return true; }
  });
  if (!r.organizacija) {
    var m = String(tx).match(/(?:kod|na stranici|na profilu|stranic[ai] od|u|na|za)\s+((?:udrug|grad|općin|opcin|crven|SUH|USUH|knjižnic|knjiznic|dom|ljekarn|trgovin|konzum|crkv|župn|zupn|ambulant|pošt|post|portal|škol|skol|vrtić|vrtic|centar|klub|DVD)[^,.;]*)/i);
    if (m) r.organizacija = m[1].trim().replace(/\s+(i|te|pa)\s.*$/i, '');
  }
  var mN = String(tx).match(/(?:spremi(?:ti)?|nazovi|naslov(?:om)?|naziv(?:om)?)\s*(?:je|kao|pod|da je)?\s*[:\-–]?\s*(?:„|")?([^,.;"”]+)/i);
  if (mN) r.naslov = mN[1].trim().replace(/^(kao|pod)\s+/i, '');
  var mB = t.match(/(\d+)\s*(komad|kom\b|plakat|letak|letk|primjer)/);
  if (mB) r.brojKomada = mB[1];
  var mL = String(tx).match(/(https?:\/\/\S+|www\.\S+)/i);
  if (mL) r.poveznica = mL[1];
  var d = new Date();
  if (ima(/prekjucer/)) { d.setDate(d.getDate() - 2); r.datum = ymd(d); }
  else if (ima(/jucer/)) { d.setDate(d.getDate() - 1); r.datum = ymd(d); }
  else if (ima(/danas/)) r.datum = ymd(d);
  var mD = t.match(/\b(\d{1,2})\.\s?(\d{1,2})\.?(?:\s?(20\d{2}))?/);
  if (mD && +mD[1] <= 31 && +mD[2] <= 12) r.datum = (mD[3] || d.getFullYear()) + '-' + pad(+mD[2]) + '-' + pad(+mD[1]);
  return r;
}

/* ═══ 3. PRIJAVE NA AKTIVNOSTI ═══════════════════════════════════════ */
function prijaveMjeseca(ym, svjeze) { return sKesom('prijave_' + ym, 'prijaveMjeseca', [ym], svjeze); }

function pocetnaPrijave() {
  S.naPromjenuReda = null; S.prijaveTermin = null;
  var ym = S.prijaveMjesec;
  $('#app').innerHTML = '<h2>Prijave na aktivnosti</h2>' +
    '<div class="btnrow one"><button class="btn gold" id="pNovaOsoba">' + I.plus + 'Prijava osobe na aktivnosti</button></div>' +
    '<div class="btnrow one"><button class="btn primary" id="pIzListe">' + I.lista + 'Mjesečna prijava iz potpisne liste</button></div>' +
    '<div class="mjesec"><button class="iconbtn" id="pmPrev">' + I.lijevo + '</button><b>' + esc(nazivMj(ym)) + '</b><button class="iconbtn" id="pmNext">' + I.desno + '</button></div>' +
    '<div id="pCekaju"></div>' +
    '<div class="card"><h3>Mjesečne prijavnice za potpis</h3><p class="muted small">Jedan PDF: za svaku osobu prijavnica sa svim aktivnostima u mjesecu (bez potpisa) – ispišite i dajte na potpis.</p>' +
    '<div class="dvoje"><div><select class="unos" id="pLok"><option value="">Sve lokacije</option>' + LOKACIJE.map(function (l) { return '<option>' + l + '</option>'; }).join('') + '</select></div>' +
    '<div><button class="btn primary full" id="pIspis">' + I.ispis + 'Izradi PDF</button></div></div>' +
    '<label class="osoba" style="border:0"><input type="checkbox" id="pSamoNep" checked><span class="ime small">Samo prijave bez elektroničkog potpisa</span></label><div id="pIspisRez"></div></div>' +
    '<div id="pTermini"><div class="spinner"></div></div>';
  $('#pNovaOsoba').onclick = prijavaOsobe;
  $('#pIzListe').onclick = function () { mjesecnaIzListe(); };
  $('#pmPrev').onclick = function () { S.prijaveMjesec = pomakniMj(ym, -1); pocetnaPrijave(); };
  $('#pmNext').onclick = function () { S.prijaveMjesec = pomakniMj(ym, 1); pocetnaPrijave(); };
  $('#pIspis').onclick = function () {
    if (!naMrezi()) { toast('Za izradu PDF-a potreban je internet.'); return; }
    var b = $('#pIspis'); b.disabled = true; b.textContent = 'Izrađujem…';
    ZP.api('ispisPrijavnica', ym, { lokacija: $('#pLok').value, samoNepotpisane: $('#pSamoNep').checked }).then(function (r) {
      $('#pIspisRez').innerHTML = '<div class="obavijest ok">Izrađeno: ' + r.osoba + ' prijavnica. <a href="' + r.url + '" target="_blank" rel="noopener"><b>Otvori ' + esc(r.naziv) + '</b></a></div>';
    }).catch(greska).then(function () { b.disabled = false; b.innerHTML = I.ispis + 'Izradi PDF'; });
  };
  var crtaj = function () {
    Promise.all([terminiMjeseca(ym), prijaveMjeseca(ym).catch(function () { return { termini: [] }; }), redZa(function (q) { return q.tip === 'prijave' && q.status !== 'gotovo'; })]).then(function (r) {
      if (S.tab !== 'prijave' || S.prijaveTermin) return;
      var broj = {};
      r[1].termini.forEach(function (t) { broj[t.kljuc] = t.prijave.length; });
      var ceka = {};
      r[2].forEach(function (q) { ceka[q.p.termin.kljuc] = (ceka[q.p.termin.kljuc] || 0) + (q.p.korisnici || []).length + (q.p.novi || []).length; });
      var poDanu = {};
      r[0].forEach(function (t) { (poDanu[t.datum] = poDanu[t.datum] || []).push(t); });
      var html = Object.keys(poDanu).sort().map(function (d) {
        return '<div class="card"><h3>' + esc(lijepDatum(d)) + '</h3><ul class="popis">' + poDanu[d].map(function (t) {
          var n = broj[t.kljuc] || 0, c = ceka[t.kljuc] || 0;
          return '<li data-k="' + esc(t.kljuc) + '" style="cursor:pointer"><span class="ime"><b>' + esc(t.pocetak) + '</b> ' + esc(t.kratko || t.aktivnost) + '<br><span class="muted small">' + esc(t.lokacija) + (t.mjesto ? ' · ' + esc(t.mjesto) : '') + '</span></span>' +
            '<span class="brojac ' + (n ? 'ok' : '') + '">' + n + (c ? ' +' + c : '') + '</span></li>';
        }).join('') + '</ul></div>';
      }).join('');
      $('#pTermini').innerHTML = html || '<div class="prazno">U ovom mjesecu nema termina.</div>';
      $$('#pTermini li[data-k]').forEach(function (li) {
        li.onclick = function () { var t = r[0].filter(function (x) { return x.kljuc === li.getAttribute('data-k'); })[0]; otvoriPrijaveTermina(t); };
      });
    }).catch(function (e) { $('#pTermini').innerHTML = '<div class="obavijest bad">' + esc(e.message) + '</div>'; });
    sKesom('potpisne_obrada', 'potpisneZaObradu', [], true).then(function (lista) {
      if (!$('#pCekaju')) return;
      lista = lista.filter(function (x) { return x.datum.slice(0, 7) === ym; });
      $('#pCekaju').innerHTML = lista.length ? '<div class="card"><h3>Potpisne liste – osobe još nisu upisane (' + lista.length + ')</h3><ul class="popis">' + lista.map(function (x) {
        return '<li data-k="' + esc(x.kljuc) + '" style="cursor:pointer"><span class="ime"><b>' + kratkiDatum(x.datum) + ' ' + esc(x.vrijeme) + '</b> ' + esc(x.aktivnost) + ' · ' + esc(x.lokacija) + '</span>' + I.desno + '</li>';
      }).join('') + '</ul></div>' : '';
      $$('#pCekaju li[data-k]').forEach(function (li) {
        li.onclick = function () { terminiMjeseca(ym).then(function (tt) { var t = tt.filter(function (x) { return x.kljuc === li.getAttribute('data-k'); })[0]; if (t) otvoriPrijaveTermina(t); }); };
      });
    }).catch(function () {});
  };
  S.osvjezi = crtaj; S.naPromjenuReda = crtaj;
  crtaj();
}

function otvoriPrijaveTermina(t) {
  S.prijaveTermin = t;
  var P = { odabrani: [], novi: [], nacin: 'potpisna' };
  $('#app').innerHTML = '<button class="btn link back" id="natrag">' + I.lijevo + 'Svi termini</button>' +
    '<div class="card thead"><span class="sifra">' + esc(t.sifra) + '</span><h2>' + esc(t.aktivnost || t.kratko) + '</h2>' +
    '<dl><dt>Datum</dt><dd>' + esc(lijepDatum(t.datum)) + '</dd><dt>Vrijeme</dt><dd>' + esc(vrijemeT(t)) + '</dd><dt>Lokacija</dt><dd>' + esc(t.lokacija) + (t.mjesto ? ', ' + esc(t.mjesto) : '') + '</dd></dl></div>' +
    '<div id="pLista" class="card"><div class="spinner"></div></div>' +
    '<div class="card"><h3>Upis osoba s potpisne liste</h3><p class="muted small">Dodirujte osobe redom kao na listi. Vrijeme prijave: vrijeme termina + 1–3 min za svaku osobu.</p>' +
    '<div class="odabrani" id="pOdabrani"></div>' +
    '<input class="unos" id="pTrazi" placeholder="Prezime ili ime…" autocomplete="off"><div id="pRez"></div>' +
    '<details style="margin-top:10px"><summary class="small">Osoba nije u bazi – dodaj novu</summary><div class="dvoje"><div><input class="unos" id="nIme" placeholder="Ime"></div><div><input class="unos" id="nPrezime" placeholder="Prezime"></div></div>' +
    '<div class="dvoje" style="margin-top:8px"><div><input class="unos" id="nGod" type="number" placeholder="Godina rođenja"></div><div><button class="btn ghost full" id="nDodaj">' + I.plus + 'Dodaj</button></div></div></details>' +
    '<label class="osoba"><input type="radio" name="nacin" value="potpisna" checked><span class="ime small">S potpisne liste (datum i vrijeme termina)</span></label>' +
    '<label class="osoba"><input type="radio" name="nacin" value="rucno"><span class="ime small">Prijava bez potpisa – odabrani datum prijave</span></label>' +
    '<div class="dvoje hidden" id="pDatumPr"><div><input class="unos" type="date" id="pDP"></div><div><input class="unos" type="time" id="pVP"></div></div>' +
    '<div class="btnrow one"><button class="btn gold" id="pSpremi">Upiši prijave</button></div></div>';
  $('#natrag').onclick = pocetnaPrijave;
  $$('input[name=nacin]').forEach(function (r) { r.onchange = function () { P.nacin = r.value; $('#pDatumPr').classList.toggle('hidden', P.nacin !== 'rucno'); }; });
  (function () { var d = new Date(); $('#pDP').value = danas(); $('#pVP').value = pad(d.getHours()) + ':' + pad(d.getMinutes()); })();
  var crtajOdabrane = function () {
    var sve = P.odabrani.map(function (k, i) { return '<span>' + (i + 1) + '. ' + esc(k.prezime + ' ' + k.ime) + '<b data-i="' + i + '">×</b></span>'; })
      .concat(P.novi.map(function (n, i) { return '<span>' + (P.odabrani.length + i + 1) + '. ' + esc(n.prezime + ' ' + n.ime) + ' (nova)<b data-n="' + i + '">×</b></span>'; }));
    $('#pOdabrani').innerHTML = sve.join('');
    $$('#pOdabrani b').forEach(function (b) {
      b.onclick = function () { if (b.hasAttribute('data-i')) P.odabrani.splice(+b.getAttribute('data-i'), 1); else P.novi.splice(+b.getAttribute('data-n'), 1); crtajOdabrane(); };
    });
    $('#pSpremi').textContent = 'Upiši prijave (' + (P.odabrani.length + P.novi.length) + ')';
  };
  korisnici().then(function (lista) {
    $('#pTrazi').oninput = function () {
      var u = norm($('#pTrazi').value);
      if (u.length < 2) { $('#pRez').innerHTML = ''; return; }
      var dijelovi = u.split(/\s+/);
      var rez = lista.filter(function (k) { var s = norm(k.prezime + ' ' + k.ime); return dijelovi.every(function (d) { return s.indexOf(d) >= 0; }); }).slice(0, 12);
      $('#pRez').innerHTML = rez.map(function (k) {
        return '<div class="osoba" data-id="' + esc(k.id) + '"><span class="ime"><b>' + esc(k.prezime) + '</b> ' + esc(k.ime) + '<br><span class="muted small">' + esc([k.god, k.naselje].filter(String).join(' · ')) + (k.bezOsobne ? ' <span class="chip bad" style="font-size:11px;padding:1px 6px">nema osobnu</span>' : '') + '</span></span>' + I.plus + '</div>';
      }).join('') || '<p class="muted small">Nema takve osobe – dodajte je kao novu.</p>';
      $$('#pRez .osoba').forEach(function (el) {
        el.onclick = function () {
          var k = lista.filter(function (x) { return x.id === el.getAttribute('data-id'); })[0];
          if (P.odabrani.some(function (x) { return x.id === k.id; })) { toast('Već je odabrana.'); return; }
          P.odabrani.push(k); crtajOdabrane(); $('#pTrazi').value = ''; $('#pRez').innerHTML = ''; $('#pTrazi').focus();
        };
      });
    };
  }).catch(function (e) { $('#pRez').innerHTML = '<p class="status-err small">' + esc(e.message) + '</p>'; });
  $('#nDodaj').onclick = function () {
    var ime = $('#nIme').value.trim(), prez = $('#nPrezime').value.trim();
    if (!ime || !prez) { toast('Upišite ime i prezime.'); return; }
    P.novi.push({ ime: ime, prezime: prez, god: $('#nGod').value.trim() }); $('#nIme').value = $('#nPrezime').value = $('#nGod').value = ''; crtajOdabrane();
  };
  $('#pSpremi').onclick = function () {
    if (!P.odabrani.length && !P.novi.length) { toast('Niste odabrali nijednu osobu.'); return; }
    ZP.uRed({ tip: 'prijave', p: { termin: t, korisnici: P.odabrani.map(function (k) { return k.id; }), novi: P.novi, nacin: P.nacin, datumPrijave: P.nacin === 'rucno' ? $('#pDP').value : '', vrijemePrijave: P.nacin === 'rucno' ? $('#pVP').value : '', imena: P.odabrani.map(function (k) { return k.prezime + ' ' + k.ime; }) },
      ime: (P.odabrani.length + P.novi.length) + ' prijava · ' + (t.kratko || t.aktivnost) + ' ' + kratkiDatum(t.datum) }).then(function () {
      toast(naMrezi() ? 'Upisujem prijave…' : 'Prijave spremljene na mobitel – upisat će se kad bude interneta.', 3500);
      P.odabrani = []; P.novi = []; crtajOdabrane(); crtajListu();
    }).catch(greska);
  };
  var crtajListu = function () {
    Promise.all([prijaveMjeseca(t.datum.slice(0, 7)).catch(function () { return { termini: [] }; }), redZa(function (q) { return q.tip === 'prijave' && q.p.termin.kljuc === t.kljuc && q.status !== 'gotovo'; }),
      sKesom('potpisne_obrada', 'potpisneZaObradu', []).catch(function () { return []; }), ZP.kesUzmi('stanje_' + t.kljuc)]).then(function (r) {
      if (S.prijaveTermin !== t) return;
      var tt = r[0].termini.filter(function (x) { return x.kljuc === t.kljuc; })[0];
      var pr = tt ? tt.prijave : [];
      var liste = r[2].filter(function (x) { return x.kljuc === t.kljuc; });
      var stDat = r[3] && r[3].datoteke ? r[3].datoteke.filter(function (d) { return d.vrsta === 'potpisna'; }) : [];
      var html = '<h3>Prijavljeni (' + pr.length + ')</h3>';
      if (liste.length || stDat.length) html += '<p class="small">Potpisna lista: ' + (liste.length ? liste : stDat).map(function (x) { return '<a href="' + (x.url) + '" target="_blank" rel="noopener">' + esc(x.naziv) + '</a>'; }).join(', ') + '</p>';
      html += pr.length ? '<ul class="popis">' + pr.map(function (p, i) {
        return '<li><span class="rb" style="width:26px;height:26px;border-radius:50%;background:var(--navy);color:#fff;display:grid;place-items:center;font-size:13px;flex:none">' + (i + 1) + '</span><span class="ime">' + esc(p.prezime + ' ' + p.ime) +
          '<br><span class="muted small">' + esc(p.datum ? kratkiDatum(p.datum) : '') + ' ' + esc(p.vrijeme) + ' · ' + (p.nacin === 'potpisna' ? 's potpisne liste' : p.nacin === 'aplikacija' ? 'aplikacija (potpisano)' : p.nacin === 'bezpotpisa' ? 'prijava bez potpisa' : 'upis') + '</span></span>' +
          (/^P[LR]-/.test(p.idPrijave) ? '<button class="x" data-uk="' + esc(p.idKorisnika) + '" aria-label="Ukloni">' + I.x + '</button>' : '') + '</li>';
      }).join('') + '</ul>' : '<p class="muted">Još nema prijava.</p>';
      if (r[1].length) html += '<h3 style="margin-top:12px">Čeka upis s mobitela</h3><ul class="popis">' + r[1].map(function (q) {
        q.naziv = (q.p.imena || []).concat((q.p.novi || []).map(function (n) { return n.prezime + ' ' + n.ime + ' (nova)'; })).join(', ');
        return stavkaRedaHtml(I.lista, q);
      }).join('') + '</ul>';
      if (liste.length) html += '<div class="btnrow one"><button class="btn ghost" id="pGotovaLista">Sve osobe s liste su upisane ✓</button></div>';
      html += '<div class="btnrow one"><button class="btn ghost" id="pMjIzListe">' + I.lista + 'Prijavi osobe s ove liste na cijeli mjesec</button></div>';
      $('#pLista').innerHTML = html;
      if ($('#pMjIzListe')) $('#pMjIzListe').onclick = function () { S.prijaveMjesec = t.datum.slice(0, 7); mjesecnaIzListe(t.kljuc); };
      $$('#pLista [data-ponovi]').forEach(function (b) { b.onclick = function () { ponovi(b.getAttribute('data-ponovi')); }; });
      $$('#pLista [data-makni]').forEach(function (b) { b.onclick = function () { makniIzReda(b.getAttribute('data-makni')); }; });
      $$('#pLista [data-uk]').forEach(function (b) {
        b.onclick = function () {
          if (!naMrezi()) { toast('Uklanjanje je moguće samo uz internet.'); return; }
          if (!confirm('Ukloniti ovu prijavu?')) return;
          ZP.api('ukloniPrijavu', t.kljuc, b.getAttribute('data-uk')).then(function () { return prijaveMjeseca(t.datum.slice(0, 7), true); }).then(crtajListu).catch(greska);
        };
      });
      if ($('#pGotovaLista')) $('#pGotovaLista').onclick = function () {
        if (!naMrezi()) { toast('Potreban je internet.'); return; }
        Promise.all(liste.map(function (x) { return ZP.api('oznaciObradjeno', x.naziv, pr.length); }))
          .then(function () { return sKesom('potpisne_obrada', 'potpisneZaObradu', [], true); }).then(function () { toast('Označeno kao obrađeno.'); crtajListu(); }).catch(greska);
      };
    });
  };
  S.naPromjenuReda = function (q) {
    if (q && q.tip === 'prijave' && q.status === 'gotovo') prijaveMjeseca(t.datum.slice(0, 7), true).then(crtajListu, crtajListu);
    else crtajListu();
  };
  crtajOdabrane(); crtajListu();
}

/** MJESEČNA PRIJAVA IZ POTPISNE LISTE
 *  1) odabere se termin čija je potpisna lista (prva u mjesecu), 2) lista se fotografira / učita (sprema se kao PDF u mapu termina),
 *  3) osobe se odaberu redom kao na listi, 4) svaka osoba prijavi se na sve odabrane termine mjeseca s datumom i vremenom prve liste. */
function mjesecnaIzListe(kljuc) {
  S.naPromjenuReda = null; S.osvjezi = null; S.prijaveTermin = { kljuc: '_mjesec' };
  var ym = S.prijaveMjesec;
  var P = { t: null, odabrani: [], novi: [], nacin: 'sifra', iskljuceni: {}, ukljuceni: {}, liste: 0 };
  $('#app').innerHTML = '<button class="btn link back" id="natrag">' + I.lijevo + 'Prijave</button><h2>Mjesečna prijava iz potpisne liste</h2>' +
    '<p class="muted small">Osobe s prve potpisne liste u mjesecu prijavljuju se na sve aktivnosti tog mjeseca. Datum i vrijeme prijave = termin s liste (+1–3 min po osobi). ' +
    'Na termin s liste upisuje se dolazak, na ostale samo prijava. Tko je već prijavljen, ostaje s prvom prijavom.</p>' +
    '<div class="mjesec"><button class="iconbtn" id="mPrev">' + I.lijevo + '</button><b>' + esc(nazivMj(ym)) + '</b><button class="iconbtn" id="mNext">' + I.desno + '</button></div>' +
    '<div class="card"><h3>1. Termin potpisne liste</h3><p class="muted small">Nije ga potrebno birati – dovoljno je učitati listu (korak 2): aplikacija s liste pročita aktivnost, datum i vrijeme i sama pronađe termin.</p><select class="unos" id="mTermin"><option value="">— odaberite termin —</option></select><div id="mTInfo"></div></div>' +
    '<div class="card" id="mListaK"><h3>2. Potpisna lista</h3><p class="muted small">Fotografija se izravna i sprema kao PDF u mapu termina (može i PDF). Imena s liste aplikacija pročita sama i ponudi ih za potvrdu.</p>' +
    '<div class="btnrow"><button class="btn primary" id="mFoto">' + I.foto + 'Fotografiraj</button><button class="btn ghost" id="mGal">' + I.galerija + 'Slika / PDF</button></div><div id="mListe"></div><div id="mOcr"></div>' + SAVJET_ISPUSTANJA + '</div>' +
    '<div class="card"><h3>3. Osobe s liste (redom)</h3><div class="odabrani" id="mOdabrani"></div>' +
    '<input class="unos" id="mTrazi" placeholder="Prezime ili ime…" autocomplete="off"><div id="mRez"></div>' +
    '<details style="margin-top:10px"><summary class="small">Osoba nije u bazi – dodaj novu</summary><div class="dvoje"><div><input class="unos" id="mIme" placeholder="Ime"></div><div><input class="unos" id="mPrez" placeholder="Prezime"></div></div>' +
    '<div class="dvoje" style="margin-top:8px"><div><input class="unos" id="mGod" type="number" placeholder="Godina rođenja"></div><div><button class="btn ghost full" id="mDodaj">' + I.plus + 'Dodaj</button></div></div></details></div>' +
    '<div class="card"><h3>4. Na koje termine</h3>' +
    '<label class="osoba"><input type="radio" name="mNacin" value="sifra" checked><span class="ime small">Ista aktivnost (šifra) na istoj lokaciji – od datuma liste do kraja mjeseca</span></label>' +
    '<label class="osoba"><input type="radio" name="mNacin" value="lokacija"><span class="ime small">Sve aktivnosti na toj lokaciji – od datuma liste do kraja mjeseca</span></label>' +
    '<label class="osoba"><input type="radio" name="mNacin" value="sve"><span class="ime small">Sve aktivnosti u mjesecu – od datuma liste</span></label>' +
    '<div id="mTermini" class="small"></div></div>' +
    '<div class="btnrow one"><button class="btn gold" id="mSpremi" disabled>Upiši mjesečne prijave</button></div><div id="mRezultat"></div>';
  $('#natrag').onclick = pocetnaPrijave;
  $('#mPrev').onclick = function () { S.prijaveMjesec = pomakniMj(ym, -1); mjesecnaIzListe(); };
  $('#mNext').onclick = function () { S.prijaveMjesec = pomakniMj(ym, 1); mjesecnaIzListe(); };
  $$('input[name=mNacin]').forEach(function (r) { r.onchange = function () { P.nacin = r.value; P.iskljuceni = {}; P.ukljuceni = {}; crtajTermine(); }; });
  var sviT = [];
  var lokOk = function (a, b) { return String(a.lokacija || '') === String(b.lokacija || ''); };
  var odabraniT = function () {
    if (!P.t) return [];
    return sviT.filter(function (x) {
      if (x.kljuc === P.t.kljuc) return true;
      if (P.iskljuceni[x.kljuc]) return false;
      if (P.ukljuceni[x.kljuc]) return true;
      if (x.datum < P.t.datum) return false;
      if (P.nacin === 'sve') return true;
      if (!lokOk(x, P.t)) return false;
      return P.nacin === 'lokacija' || x.sifra === P.t.sifra;
    });
  };
  var gumb = function () {
    var n = P.odabrani.length + P.novi.length, m = odabraniT().length;
    var b = $('#mSpremi'); b.disabled = !P.t || !n;
    b.textContent = 'Upiši mjesečne prijave (' + n + ' os. × ' + m + ' term.)';
  };
  var crtajTermine = function () {
    if (!P.t) { $('#mTermini').innerHTML = '<p class="muted">Najprije odaberite termin potpisne liste.</p>'; gumb(); return; }
    var sel = {}; odabraniT().forEach(function (x) { sel[x.kljuc] = 1; });
    $('#mTermini').innerHTML = '<p class="muted">Kvačicom možete dodati ili maknuti pojedini termin.</p>' + sviT.map(function (x) {
      var prvi = x.kljuc === P.t.kljuc;
      return '<label class="osoba"><input type="checkbox" data-mk="' + esc(x.kljuc) + '"' + (sel[x.kljuc] ? ' checked' : '') + (prvi ? ' disabled' : '') + '>' +
        '<span class="ime small"><b>' + esc(kratkiDatum(x.datum)) + ' ' + esc(x.pocetak || '') + '</b> ' + esc(x.sifra) + ' · ' + esc(x.kratko || x.aktivnost) + ' · ' + esc(x.lokacija) + (prvi ? ' <b>(lista – dolazak)</b>' : '') + '</span></label>';
    }).join('');
    $$('#mTermini [data-mk]').forEach(function (c) {
      c.onchange = function () { var k = c.getAttribute('data-mk'); if (c.checked) { delete P.iskljuceni[k]; P.ukljuceni[k] = 1; } else { delete P.ukljuceni[k]; P.iskljuceni[k] = 1; } gumb(); };
    });
    gumb();
  };
  var crtajListe = function () {
    if (!P.t) { $('#mListe').innerHTML = ''; return; }
    Promise.all([redZa(function (q) { return q.tip === 'datoteka' && q.vrsta === 'potpisna' && q.termin.kljuc === P.t.kljuc; }),
      sKesom('potpisne_obrada', 'potpisneZaObradu', []).catch(function () { return []; })]).then(function (r) {
      var html = r[0].map(function (q) { return '<p class="small">' + I.lista + ' ' + esc(q.ime) + ' – ' + (q.status === 'gotovo' ? 'predano ✓' : 'čeka slanje') + '</p>'; }).join('');
      html += r[1].filter(function (x) { return x.kljuc === P.t.kljuc; }).map(function (x) { return '<p class="small"><a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(x.naziv) + '</a></p>'; }).join('');
      $('#mListe').innerHTML = html;
    });
  };
  var odaberiTermin = function (k) {
    P.t = sviT.filter(function (x) { return x.kljuc === k; })[0] || null;
    P.iskljuceni = {}; P.ukljuceni = {};
    $('#mTInfo').innerHTML = P.t ? '<p class="small"><b>' + esc(lijepDatum(P.t.datum)) + ', ' + esc(vrijemeT(P.t)) + '</b><br>' + esc(P.t.sifra) + ' · ' + esc(P.t.aktivnost || P.t.kratko) + ' · ' + esc(P.t.lokacija) + (P.t.mjesto ? ', ' + esc(P.t.mjesto) : '') + '</p>' : '';
    crtajTermine(); crtajListe();
  };
  var popuniTermine = function (tt) {
    sviT = tt.slice().sort(function (a, b) { return (a.datum + (a.pocetak || '')).localeCompare(b.datum + (b.pocetak || '')); });
    $('#mTermin').innerHTML = '<option value="">— odaberite termin (ili samo učitajte listu) —</option>' + sviT.map(function (x) {
      return '<option value="' + esc(x.kljuc) + '">' + esc(kratkiDatum(x.datum) + ' ' + (x.pocetak || '') + ' · ' + x.sifra + ' · ' + (x.kratko || x.aktivnost) + ' · ' + x.lokacija) + '</option>';
    }).join('');
    $('#mTermin').onchange = function () { odaberiTermin($('#mTermin').value); };
  };
  terminiMjeseca(ym).then(function (tt) {
    popuniTermine(tt);
    if (kljuc) { $('#mTermin').value = kljuc; odaberiTermin(kljuc); } else crtajTermine();
  }).catch(function (e) { $('#mTInfo').innerHTML = '<p class="status-err small">' + esc(e.message) + '</p>'; });
  /* šifre s Majinih lista → šifre kalendara (npr. A.2.2.2.a → A.2.2.A, A.3 → A6) */
  var normSifra = function (x) {
    x = String(x || '').toUpperCase().replace(/\s/g, '').replace(/\.$/, '');
    var al = { 'A.2.2.2.A': 'A.2.2.A', 'A.2.2.2.B': 'A.2.2.B', 'A.2.2.3': 'A.2.3', 'A.3': 'A6', 'A.6': 'A6', 'A.4': 'A7', 'A.7': 'A7' };
    return al[x] || x;
  };
  /* termin s potpisne liste: traži se u kalendaru po datumu i šifri; ako ga nema, nudi se izrada iz podataka s liste */
  var terminIzListe = function (z, datoteke) {
    if (!z || !z.datum) { $('#mTInfo').innerHTML = '<p class="status-err small">Na listi nisam pročitala datum – odaberite termin ručno.</p>'; P.cekaju = datoteke; return; }
    var ym2 = z.datum.slice(0, 7);
    terminiMjeseca(ym2).then(function (tt) {
      if (ym2 !== ym) { ym = ym2; S.prijaveMjesec = ym2; $('.mjesec b').textContent = nazivMj(ym2); }
      popuniTermine(tt);
      var s = normSifra(z.sifra), kand = tt.filter(function (x) { return x.datum === z.datum; });
      var t = kand.filter(function (x) { return normSifra(x.sifra) === s && (!z.lokacija || x.lokacija === z.lokacija); })[0] ||
        kand.filter(function (x) { return normSifra(x.sifra) === s; })[0] ||
        (s ? null : kand.filter(function (x) { return z.od && x.pocetak === z.od; })[0]);
      if (t) {
        $('#mTermin').value = t.kljuc; odaberiTermin(t.kljuc);
        $('#mTInfo').insertAdjacentHTML('afterbegin', '<div class="obavijest ok">Termin pročitan s liste ✓</div>');
        if (datoteke) { primiListe(P.t, datoteke); setTimeout(crtajListe, 1500); }
        return;
      }
      var akt = (ZZ.AKTIVNOSTI || []).filter(function (a) { return normSifra(a.s) === s; })[0];
      var naziv = akt ? akt.naziv : (z.naziv ? z.naziv.charAt(0) + z.naziv.slice(1).toLowerCase() : 'Aktivnost');
      var lokK = z.lokacija === 'Dubrava' ? 'DUB' : 'MUH', lok = (ZZ.LOKACIJE.filter(function (l) { return l.k === lokK; })[0] || ZZ.LOKACIJE[0]).naziv;
      $('#mTInfo').innerHTML = '<div class="obavijest warn">Na listi piše: <b>' + esc(s || '?') + ' ' + esc(naziv) + '</b>, ' + esc(lijepDatum(z.datum)) + (z.od ? ', ' + esc(z.od + '–' + (z.do || '')) : '') + ', ' + esc(z.lokacija || 'MUH') +
        '. Tog termina nema u kalendaru.</div><div class="btnrow one"><button class="btn gold" id="mIzradiT">' + I.plus + 'Upiši termin u kalendar i nastavi</button></div>';
      $('#mIzradiT').onclick = function () {
        var zap = { id: U.id('K'), datum: z.datum, od: z.od || '', do: z.do || '', sifra: s || '', naziv: naziv, lokacija: lok, voditelj: akt && akt.voditelj || '', opis: '', boja: akt && akt.boja || null, web: true, status: 'Održano', izvor: 'potpisna lista (aplikacija)' };
        KS.spremi('kalendar', zap).then(function () {
          var nt = { kljuc: zap.id, datum: zap.datum, pocetak: zap.od, zavrsetak: zap.do, sifra: zap.sifra, aktivnost: zap.naziv, kratko: '', lokacija: z.lokacija || 'MUH', mjesto: lok, voditelj: zap.voditelj };
          sviT.push(nt); popuniTermine(sviT); $('#mTermin').value = nt.kljuc; odaberiTermin(nt.kljuc);
          $('#mTInfo').insertAdjacentHTML('afterbegin', '<div class="obavijest ok">Termin upisan u kalendar ✓</div>');
          if (datoteke) { primiListe(P.t, datoteke); setTimeout(crtajListe, 1500); }
        }).catch(greska);
      };
    }).catch(greska);
  };
  var uzmiListu = function (f) {
    f = f.filter(function (x) { return jeSlika(x) || jePdf(x); });
    if (!f.length) return;
    if (P.t) { primiListe(P.t, f); setTimeout(crtajListe, 1500); prepoznajListu(f[0], null); }
    else if (!naMrezi()) { toast('Bez interneta termin se ne može pročitati s liste – odaberite ga ručno.'); }
    else prepoznajListu(f[0], f);
  };
  /* automatsko čitanje imena s liste (Google OCR na Disku projekta) – rezultat se potvrđuje prije upisa */
  var prepoznajListu = function (dat, cekaTermin) {
    if (!naMrezi()) { $('#mOcr').innerHTML = '<p class="muted small">Imena s liste prepoznat će se kad bude interneta – ili ih odaberite ručno ispod.</p>'; return; }
    $('#mOcr').innerHTML = '<div class="obavijest">Čitam imena s potpisne liste…</div>';
    var priprema = jePdf(dat) ? Promise.resolve({ blob: dat, mime: 'application/pdf' }) : smanjiFoto(dat);
    priprema.then(function (r) { return ZP.b64(r.blob).then(function (b) { return ZP.api('ocrListe', b, r.mime); }); }).then(function (rez) {
      if (cekaTermin) terminIzListe(rez && rez.zaglavlje, cekaTermin);
      var os = (rez && rez.osobe) || [];
      if (!os.length) { $('#mOcr').innerHTML = '<p class="muted small">Na listi nisam prepoznala imena – odaberite osobe ručno ispod.</p>'; return; }
      $('#mOcr').innerHTML = '<h4 style="margin:10px 0 4px">Prepoznato s liste (' + os.length + ')</h4><p class="muted small">Provjerite imena – nove osobe možete ispraviti prije dodavanja.</p>' +
        os.map(function (o, i) {
          var u = !!o.korisnik;
          return '<div class="osoba" style="gap:6px;align-items:center"><input type="checkbox" data-oi="' + i + '" checked>' +
            (u ? '<span class="ime"><b>' + esc(o.prezime) + '</b> ' + esc(o.ime) + ' <span class="chip ok" style="font-size:11px;padding:1px 6px">u bazi</span><br><span class="muted small">pročitano: ' + esc(o.procitano) + '</span></span>'
               : '<span class="ime" style="flex:1"><span class="dvoje"><input class="unos" data-oime="' + i + '" value="' + esc(o.ime) + '" placeholder="Ime"><input class="unos" data-oprez="' + i + '" value="' + esc(o.prezime) + '" placeholder="Prezime"></span>' +
                 '<span class="muted small">nova osoba · pročitano: ' + esc(o.procitano) + (o.slicno ? ' · slično: <a href="#" data-oslicno="' + i + '">' + esc(o.slicno.prezime + ' ' + o.slicno.ime) + '</a>' : '') + '</span></span>') + '</div>';
        }).join('') + '<div class="btnrow one"><button class="btn primary" id="mOcrDodaj">Dodaj označene na popis</button></div>';
      $$('#mOcr [data-oslicno]').forEach(function (a) {
        a.onclick = function (e) { e.preventDefault(); var o = os[+a.getAttribute('data-oslicno')]; o.korisnik = o.slicno; o.ime = o.slicno.ime; o.prezime = o.slicno.prezime;
          var red = a.closest('.osoba'); red.querySelector('.ime').innerHTML = '<b>' + esc(o.prezime) + '</b> ' + esc(o.ime) + ' <span class="chip ok" style="font-size:11px;padding:1px 6px">u bazi</span>'; };
      });
      $('#mOcrDodaj').onclick = function () {
        var n = 0;
        os.forEach(function (o, i) {
          var c = $('#mOcr [data-oi="' + i + '"]'); if (!c || !c.checked) return;
          if (o.korisnik) {
            if (P.odabrani.some(function (x) { return x.id === o.korisnik.id; })) return;
            P.odabrani.push({ id: o.korisnik.id, ime: o.korisnik.ime, prezime: o.korisnik.prezime }); n++;
          } else {
            var ime = ($('#mOcr [data-oime="' + i + '"]') || {}).value || '', pr = ($('#mOcr [data-oprez="' + i + '"]') || {}).value || '';
            ime = ime.trim(); pr = pr.trim(); if (!ime || !pr) return;
            if (P.novi.some(function (x) { return norm(x.ime + ' ' + x.prezime) === norm(ime + ' ' + pr); })) return;
            P.novi.push({ ime: ime, prezime: pr, god: '' }); n++;
          }
        });
        crtajOdabrane(); $('#mOcr').innerHTML = '<div class="obavijest ok">Dodano na popis: ' + n + ' osoba. Provjerite popis u koraku 3 pa upišite prijave.</div>';
      };
    }).catch(function (e) { $('#mOcr').innerHTML = '<p class="status-err small">Čitanje liste nije uspjelo (' + esc(e.message) + ') – odaberite osobe ručno.</p>'; });
  };
  $('#mFoto').onclick = function () { odaberi('image/*', true, false, uzmiListu); };
  $('#mGal').onclick = function () { odaberi('image/*,application/pdf', false, true, uzmiListu); };
  zonaIspustanja($('#mListaK'), uzmiListu);
  var crtajOdabrane = function () {
    $('#mOdabrani').innerHTML = P.odabrani.map(function (k, i) { return '<span>' + (i + 1) + '. ' + esc(k.prezime + ' ' + k.ime) + '<b data-i="' + i + '">×</b></span>'; })
      .concat(P.novi.map(function (n, i) { return '<span>' + (P.odabrani.length + i + 1) + '. ' + esc(n.prezime + ' ' + n.ime) + ' (nova)<b data-n="' + i + '">×</b></span>'; })).join('');
    $$('#mOdabrani b').forEach(function (b) {
      b.onclick = function () { if (b.hasAttribute('data-i')) P.odabrani.splice(+b.getAttribute('data-i'), 1); else P.novi.splice(+b.getAttribute('data-n'), 1); crtajOdabrane(); };
    });
    gumb();
  };
  korisnici().then(function (lista) {
    $('#mTrazi').oninput = function () {
      var u = norm($('#mTrazi').value);
      if (u.length < 2) { $('#mRez').innerHTML = ''; return; }
      var dijelovi = u.split(/\s+/);
      var rez = lista.filter(function (k) { var s = norm(k.prezime + ' ' + k.ime); return dijelovi.every(function (d) { return s.indexOf(d) >= 0; }); }).slice(0, 12);
      $('#mRez').innerHTML = rez.map(function (k) {
        return '<div class="osoba" data-id="' + esc(k.id) + '"><span class="ime"><b>' + esc(k.prezime) + '</b> ' + esc(k.ime) + '<br><span class="muted small">' + esc([k.god, k.naselje].filter(String).join(' · ')) + (k.bezOsobne ? ' <span class="chip bad" style="font-size:11px;padding:1px 6px">nema osobnu</span>' : '') + '</span></span>' + I.plus + '</div>';
      }).join('') || '<p class="muted small">Nema takve osobe – dodajte je kao novu.</p>';
      $$('#mRez .osoba').forEach(function (el) {
        el.onclick = function () {
          var k = lista.filter(function (x) { return x.id === el.getAttribute('data-id'); })[0];
          if (P.odabrani.some(function (x) { return x.id === k.id; })) { toast('Već je odabrana.'); return; }
          P.odabrani.push(k); crtajOdabrane(); $('#mTrazi').value = ''; $('#mRez').innerHTML = ''; $('#mTrazi').focus();
        };
      });
    };
  }).catch(function (e) { $('#mRez').innerHTML = '<p class="status-err small">' + esc(e.message) + '</p>'; });
  $('#mDodaj').onclick = function () {
    var ime = $('#mIme').value.trim(), prez = $('#mPrez').value.trim();
    if (!ime || !prez) { toast('Upišite ime i prezime.'); return; }
    P.novi.push({ ime: ime, prezime: prez, god: $('#mGod').value.trim() }); $('#mIme').value = $('#mPrez').value = $('#mGod').value = ''; crtajOdabrane();
  };
  $('#mSpremi').onclick = function () {
    if (!P.t) { toast('Odaberite termin potpisne liste.'); return; }
    if (!P.odabrani.length && !P.novi.length) { toast('Niste odabrali nijednu osobu.'); return; }
    var ciljevi = odabraniT().map(function (x) { return x.kljuc; });
    var n = P.odabrani.length + P.novi.length;
    ZP.uRed({ tip: 'prijaveMjesec', p: { termin: P.t, korisnici: P.odabrani.map(function (k) { return k.id; }), novi: P.novi, termini: ciljevi,
      imena: P.odabrani.map(function (k) { return k.prezime + ' ' + k.ime; }) },
      ime: n + ' os. × ' + ciljevi.length + ' term. · ' + (P.t.kratko || P.t.aktivnost) + ' ' + kratkiDatum(P.t.datum) }).then(function () {
      $('#mRezultat').innerHTML = '<div class="obavijest ok">Spremljeno: ' + n + ' osoba na ' + ciljevi.length + ' termina. ' + (naMrezi() ? 'Upisujem u tablicu…' : 'Upisat će se kad bude interneta.') + '</div>';
      P.odabrani = []; P.novi = []; crtajOdabrane();
    }).catch(greska);
  };
  S.naPromjenuReda = function (q) {
    if (q && q.tip === 'prijaveMjesec' && q.status === 'gotovo' && q.rez) $('#mRezultat') && ($('#mRezultat').innerHTML = '<div class="obavijest ok">Upisano: ' + q.rez.dodano + ' prijava (' + q.rez.osoba + ' osoba' + (q.rez.novihKorisnika ? ', novih u bazi: ' + q.rez.novihKorisnika : '') + (q.rez.preskoceno ? ', već prijavljenih preskočeno: ' + q.rez.preskoceno : '') + ').</div>');
    if (q && q.tip === 'datoteka') crtajListe();
  };
  crtajOdabrane();
}

/** Prijava jedne osobe na više aktivnosti (kao u aplikaciji „Prijave na aktivnosti”) – bez potpisa, s odabranim datumom prijave. */
function prijavaOsobe() {
  S.naPromjenuReda = null; S.osvjezi = null; S.prijaveTermin = { kljuc: '_osoba' };
  var sad = new Date();
  var P = { osoba: null, novi: null, datum: danas(), vrijeme: pad(sad.getHours()) + ':' + pad(sad.getMinutes()), termini: {}, opce: {}, ym: S.prijaveMjesec, lok: '', osobne: [] };
  $('#app').innerHTML = '<button class="btn link back" id="natrag">' + I.lijevo + 'Prijave</button><h2>Prijava na aktivnosti</h2>' +
    '<p class="muted small">Osoba iz baze (ili nova), odabrani datum prijave, bez potpisa. Potpisuje se kasnije na mjesečnoj prijavnici.</p>' +
    '<div class="card"><h3>1. Osoba</h3><div class="odabrani" id="poOsoba"></div>' +
    '<input class="unos" id="poTrazi" placeholder="Prezime ili ime…" autocomplete="off"><div id="poRez"></div>' +
    '<details style="margin-top:10px" id="poNovaD"><summary class="small">Osoba nije u bazi – upiši novu</summary>' +
    '<p class="small" style="margin:6px 0"><b>Obavezno je samo ime i prezime</b> – vrijeme prijave se bilježi samo. Ostalo (datum rođenja, OIB, adresa, spol, osobna) može se upisati naknadno; bez osobne osoba se u bazi označi „NEMA osobnu”.</p>' +
    '<div class="dvoje"><div><input class="unos" id="poIme" placeholder="Ime *"></div><div><input class="unos" id="poPrez" placeholder="Prezime *"></div></div>' +
    '<div class="dvoje" style="margin-top:8px"><div><input class="unos" id="poDR" inputmode="numeric" placeholder="Datum rođenja (dd.mm.gggg.)"></div><div><input class="unos" id="poOib" inputmode="numeric" maxlength="11" placeholder="OIB"></div></div>' +
    '<div class="dvoje" style="margin-top:8px"><div><input class="unos" id="poAdr" placeholder="Adresa (ulica i broj)"></div><div><input class="unos" id="poNas" placeholder="Naselje"></div></div>' +
    '<div style="margin-top:8px"><select class="unos" id="poSpol"><option value="">Spol</option><option value="Z">Žensko</option><option value="M">Muško</option></select></div>' +
    '<p class="muted small">Za novu osobu odmah se izrađuju ulazni (O1), izlazni (O2) obrazac i suglasnost u njezinu mapu (Drive › Zajedno za bolje sutra – korisnici › NOVI KORISNICI ZNS… › redni broj).</p>' +
    '<div class="btnrow one"><button class="btn ghost" id="poNovaOK">' + I.plus + 'Koristi ovu osobu</button></div></details>' +
    '<div style="margin-top:12px"><label class="polje" for="poTel">Broj telefona</label><input class="unos" id="poTel" type="tel" inputmode="tel" autocomplete="off" placeholder="npr. 091 234 5678"></div>' +
    '<div style="margin-top:12px"><b class="small">Osobna iskaznica</b> <span class="muted small">– prednja i stražnja strana (fotografija, slika ili PDF). Sprema se u povjerljivu mapu, odvojeno od materijala provedbe.</span>' +
    '<div class="btnrow"><button class="btn ghost" type="button" id="poOsK">' + I.foto + 'Fotografiraj</button><button class="btn ghost" type="button" id="poOsU">' + I.galerija + 'Učitaj</button></div><div class="chips" id="poOsL"></div></div>' +
    '<div class="btnrow one hidden" id="poObrW" style="margin-top:10px"><button class="btn ghost wrap" type="button" id="poObr">' + I.lista + 'Izradi / obnovi O1, O2 i suglasnost</button></div></div>' +
    '<div class="card"><h3>2. Datum prijave</h3><div class="dvoje"><div><label class="polje" for="poDatum">Datum</label><input class="unos" type="date" id="poDatum"></div>' +
    '<div><label class="polje" for="poVrij">Vrijeme</label><input class="unos" type="time" id="poVrij"></div></div></div>' +
    '<div class="card"><h3>3. Termini</h3><div class="mjesec"><button class="iconbtn" id="poPrev">' + I.lijevo + '</button><b id="poMj"></b><button class="iconbtn" id="poNext">' + I.desno + '</button></div>' +
    '<select class="unos" id="poLok"><option value="">Sve lokacije</option>' + LOKACIJE.map(function (l) { return '<option>' + l + '</option>'; }).join('') + '</select>' +
    '<div id="poTermini"><div class="spinner"></div></div></div>' +
    '<div class="card"><h3>4. Opća prijava (termin naknadno)</h3><p class="muted small">Za aktivnosti bez određenog termina.</p>' +
    '<select class="unos" id="poOLok">' + LOKACIJE.map(function (l) { return '<option>' + l + '</option>'; }).join('') + '</select><div id="poOpce"></div></div>' +
    '<div class="card"><div id="poSazetak" class="small"></div><div class="btnrow one"><button class="btn gold" id="poSpremi">Prijavi</button></div></div>';
  $('#natrag').onclick = function () { S.prijaveTermin = null; pocetnaPrijave(); };
  $('#poDatum').value = P.datum; $('#poVrij').value = P.vrijeme;
  $('#poDatum').onchange = function () { P.datum = $('#poDatum').value; sazetak(); };
  $('#poVrij').onchange = function () { P.vrijeme = $('#poVrij').value; sazetak(); };
  $('#poPrev').onclick = function () { P.ym = pomakniMj(P.ym, -1); crtajTermine(); };
  $('#poNext').onclick = function () { P.ym = pomakniMj(P.ym, 1); crtajTermine(); };
  $('#poLok').onchange = function () { P.lok = $('#poLok').value; crtajTermine(); };
  $('#poOLok').onchange = crtajOpce;

  function crtajOsobu() {
    var o = P.osoba ? P.osoba.prezime + ' ' + P.osoba.ime + (P.osoba.god ? ' (' + P.osoba.god + ')' : '') : P.novi ? P.novi.prezime + ' ' + P.novi.ime + ' (nova)' : '';
    $('#poOsoba').innerHTML = o ? '<span>' + esc(o) + '<b id="poMakni">×</b></span>' : '<p class="muted small">Odaberite osobu.</p>';
    if ($('#poMakni')) $('#poMakni').onclick = function () { P.osoba = P.novi = null; crtajOsobu(); };
    $('#poObrW').classList.toggle('hidden', !P.osoba);
    sazetak();
  }
  korisnici().then(function (lista) {
    $('#poTrazi').oninput = function () {
      var u = norm($('#poTrazi').value);
      if (u.length < 2) { $('#poRez').innerHTML = ''; return; }
      var dij = u.split(/\s+/);
      var rez = lista.filter(function (k) { var s = norm(k.prezime + ' ' + k.ime); return dij.every(function (d) { return s.indexOf(d) >= 0; }); }).slice(0, 12);
      $('#poRez').innerHTML = rez.map(function (k) {
        return '<div class="osoba" data-id="' + esc(k.id) + '"><span class="ime"><b>' + esc(k.prezime) + '</b> ' + esc(k.ime) + '<br><span class="muted small">' + esc([k.id, k.god, k.naselje].filter(String).join(' · ')) + (k.bezOsobne ? ' <span class="chip bad" style="font-size:11px;padding:1px 6px">nema osobnu</span>' : '') + '</span></span>' + I.plus + '</div>';
      }).join('') || '<p class="muted small">Nema takve osobe – upišite je kao novu.</p>';
      $$('#poRez .osoba').forEach(function (el) {
        el.onclick = function () { P.osoba = lista.filter(function (x) { return x.id === el.getAttribute('data-id'); })[0]; P.novi = null; if (P.osoba && P.osoba.tel && !$('#poTel').value) $('#poTel').value = P.osoba.tel; $('#poTrazi').value = ''; $('#poRez').innerHTML = ''; crtajOsobu(); };
      });
    };
  }).catch(function (e) { $('#poRez').innerHTML = '<p class="status-err small">' + esc(e.message) + '</p>'; });
  function dodajOsobne(files) {
    files.forEach(function (f) {
      var pdf = /pdf/i.test(f.type) || /\.pdf$/i.test(f.name || '');
      (pdf ? Promise.resolve({ blob: f, mime: 'application/pdf', ext: 'pdf' }) : smanjiFoto(f)).then(function (r) {
        P.osobne.push({ blob: r.blob, mime: r.mime, ext: r.ext, ime: f.name || 'osobna' }); crtajOsobne();
      }).catch(function () { toast('Datoteka se ne može pročitati: ' + (f.name || '')); });
    });
  }
  function crtajOsobne() {
    $('#poOsL').innerHTML = P.osobne.map(function (o, i) { return '<span class="chip ok">Osobna ' + (i + 1) + (o.ext === 'pdf' ? ' (PDF)' : '') + ' <b data-osx="' + i + '" style="cursor:pointer">×</b></span>'; }).join('');
    $$('#poOsL [data-osx]').forEach(function (b) { b.onclick = function () { P.osobne.splice(+b.getAttribute('data-osx'), 1); crtajOsobne(); }; });
    sazetak();
  }
  $('#poObr').onclick = function () {
    if (!P.osoba) return;
    var o = P.osoba;
    if (!confirm('Izraditi ulazni (O1), izlazni (O2) obrazac i suglasnost za ' + o.prezime + ' ' + o.ime + ' s podacima iz baze?\n\nSpremaju se u mapu osobe na Driveu (Zajedno za bolje sutra – korisnici). Ako osoba još nema mapu u aplikaciji, dobit će novu mapu u NOVI KORISNICI ZNS… prema datumu ulaska. Postojeći obrasci u toj mapi zamijenit će se novima.')) return;
    ZP.uRed({ tip: 'obrasci', p: { idKorisnika: o.id }, ime: 'Obrasci O1, O2, suglasnost · ' + o.prezime + ' ' + o.ime }).then(function () {
      toast(naMrezi() ? 'Izrađujem obrasce za ' + o.prezime + ' ' + o.ime + '…' : 'Spremljeno – obrasci će se izraditi kad bude interneta.', 3500);
    }).catch(greska);
  };
  $('#poOsK').onclick = function () { odaberi('image/*', true, false, dodajOsobne); };
  $('#poOsU').onclick = function () { odaberi('image/*,application/pdf', false, true, dodajOsobne); };
  $('#poNovaOK').onclick = function () {
    var ime = $('#poIme').value.trim(), prez = $('#poPrez').value.trim();
    if (!ime || !prez) { toast('Upišite ime i prezime.'); return; }
    var dr = $('#poDR').value.trim(), oib = $('#poOib').value.replace(/\D/g, '');
    if (oib && oib.length !== 11) { toast('OIB mora imati 11 znamenki.'); return; }
    var gm = dr.match(/(19|20)\d{2}/);
    P.novi = { ime: ime, prezime: prez, god: gm ? gm[0] : '', datumRodjenja: dr, oib: oib, adresa: $('#poAdr').value.trim(), spol: $('#poSpol').value, naselje: $('#poNas').value.trim() }; P.osoba = null;
    $('#poNovaD').open = false; crtajOsobu();
  };

  function crtajTermine() {
    $('#poMj').textContent = nazivMj(P.ym);
    $('#poTermini').innerHTML = '<div class="spinner"></div>';
    terminiMjeseca(P.ym).then(function (tt) {
      if (!$('#poTermini')) return;
      tt = tt.filter(function (t) { return !P.lok || t.lokacija === P.lok; });
      var poDanu = {};
      tt.forEach(function (t) { (poDanu[t.datum] = poDanu[t.datum] || []).push(t); });
      $('#poTermini').innerHTML = Object.keys(poDanu).sort().map(function (d) {
        return '<div class="small" style="margin-top:10px;font-weight:700;color:var(--navy)">' + esc(lijepDatum(d)) + '</div>' + poDanu[d].map(function (t) {
          return '<label class="osoba"><input type="checkbox" data-k="' + esc(t.kljuc) + '"' + (P.termini[t.kljuc] ? ' checked' : '') + '><span class="ime"><b>' + esc(t.pocetak) + '</b> ' + esc(t.kratko || t.aktivnost) +
            '<br><span class="muted small">' + esc(t.sifra + ' · ' + t.lokacija + (t.mjesto ? ' · ' + t.mjesto : '')) + '</span></span></label>';
        }).join('');
      }).join('') || '<p class="muted">Nema termina.</p>';
      $$('#poTermini input[data-k]').forEach(function (c) {
        c.onchange = function () { var t = tt.filter(function (x) { return x.kljuc === c.getAttribute('data-k'); })[0]; if (c.checked) P.termini[t.kljuc] = t; else delete P.termini[t.kljuc]; sazetak(); };
      });
    }).catch(function (e) { $('#poTermini').innerHTML = '<p class="status-err small">' + esc(e.message) + '</p>'; });
  }
  var AKT = null;
  function crtajOpce() {
    var lok = $('#poOLok').value;
    var pr = AKT ? Promise.resolve(AKT) : sKesom('aktivnosti_prijave', 'aktivnostiPrijave', []).then(function (a) { AKT = a; return a; });
    pr.then(function (a) {
      if (!$('#poOpce')) return;
      a = a.filter(function (x) { return !x.lokacije || !x.lokacije.length || x.lokacije.indexOf(lok) >= 0; });
      $('#poOpce').innerHTML = a.map(function (x) {
        var k = x.sifra + '|' + x.aktivnost + '|' + lok;
        return '<label class="osoba"><input type="checkbox" data-o="' + esc(k) + '"' + (P.opce[k] ? ' checked' : '') + '><span class="ime">' + esc(x.aktivnost) + '<br><span class="muted small">' + esc(x.sifra + ' · ' + lok) + '</span></span></label>';
      }).join('');
      $$('#poOpce input[data-o]').forEach(function (c) {
        c.onchange = function () { var d = c.getAttribute('data-o').split('|'); if (c.checked) P.opce[c.getAttribute('data-o')] = { sifra: d[0], aktivnost: d[1], lokacija: d[2] }; else delete P.opce[c.getAttribute('data-o')]; sazetak(); };
      });
    }).catch(function (e) {
      $('#poOpce').innerHTML = '<p class="muted small">' + esc(/Nepoznata akcija/.test(e.message) ? 'Opća prijava radi nakon objave nove verzije API-ja.' : e.message) + '</p>';
    });
  }
  function sazetak() {
    var nT = Object.keys(P.termini).length, nO = Object.keys(P.opce).length;
    var o = P.osoba ? P.osoba.prezime + ' ' + P.osoba.ime : P.novi ? P.novi.prezime + ' ' + P.novi.ime : '—';
    $('#poSazetak').innerHTML = '<b>' + esc(o) + '</b> · prijava ' + esc(P.datum ? kratkiDatum(P.datum) + P.datum.slice(0, 4) + '.' : '') + ' u ' + esc(P.vrijeme || '') +
      '<br>Termina: <b>' + nT + '</b> · općih prijava: <b>' + nO + '</b> · osobna: <b>' + P.osobne.length + '</b>';
    $('#poSpremi').textContent = nT + nO ? 'Prijavi (' + (nT + nO) + ')' : P.osobne.length ? 'Spremi osobnu' : 'Spremi';
  }
  $('#poSpremi').onclick = function () {
    if (!P.osoba && !P.novi) { toast('Odaberite osobu.'); return; }
    if (!P.datum) { toast('Odaberite datum prijave.'); return; }
    var tt = Object.keys(P.termini).map(function (k) { return P.termini[k]; }), oo = Object.keys(P.opce).map(function (k) { return P.opce[k]; });
    if (!tt.length && !oo.length && !P.osobne.length && !$('#poTel').value.trim()) { toast('Odaberite barem jedan termin ili aktivnost (ili dodajte osobnu).'); return; }
    var kasni = tt.filter(function (t) { return t.datum < P.datum; });
    if (kasni.length && !confirm('Datum prijave je nakon ' + kasni.length + ' odabranih termina. Ipak spremiti?')) return;
    var ime = P.osoba ? P.osoba.prezime + ' ' + P.osoba.ime : P.novi.prezime + ' ' + P.novi.ime + ' (nova)';
    var osobne = P.osobne.slice(), tel = $('#poTel').value.replace(/[^\d+ /-]/g, '').trim();
    ZP.uRed({ tip: 'prijavaOsobe', p: { korisnik: P.osoba ? P.osoba.id : null, novi: P.novi, datum: P.datum, vrijeme: P.vrijeme, termini: tt, opce: oo, telefon: tel, samoOsobna: !tt.length && !oo.length, imaOsobnu: osobne.length > 0 },
      osobne: osobne, velicina: osobne.reduce(function (s, o) { return s + o.blob.size; }, 0),
      ime: ime + ' · ' + (tt.length + oo.length) + ' aktivnosti' + (osobne.length ? ' + osobna' : '') }).then(function () {
      toast(naMrezi() ? 'Prijavljujem: ' + ime : 'Spremljeno na mobitel – upisat će se kad bude interneta.', 3500);
      P.osoba = P.novi = null; P.termini = {}; P.opce = {}; P.osobne = []; $('#poTel').value = '';
      crtajOsobu(); crtajTermine(); crtajOpce(); crtajOsobne();
    }).catch(greska);
  };
  crtajOsobu(); crtajTermine(); crtajOpce();
}

/* ═══ 4. SLANJE I POSTAVKE ═══════════════════════════════════════════ */
function pocetnaSlanje() {
  var crtaj = function () {
    Promise.all([ZP.redSvi(), ZP.postavke(), navigator.storage && navigator.storage.estimate ? navigator.storage.estimate() : Promise.resolve(null)]).then(function (r) {
      if (S.tab !== 'slanje') return;
      var red = r[0].slice().reverse(), p = r[1], pr = r[2];
      var ceka = red.filter(function (q) { return q.status !== 'gotovo'; });
      var opis = function (q) {
        if (q.tip === 'datoteka') return { foto: 'Fotografija', video: 'Video', potpisna: 'Potpisna lista' }[q.vrsta] + ' · ' + (q.termin.kratko || q.termin.aktivnost) + ' ' + kratkiDatum(q.termin.datum);
        if (q.tip === 'napomena') return 'Napomena · ' + (q.termin.kratko || q.termin.aktivnost) + ' ' + kratkiDatum(q.termin.datum);
        if (q.tip === 'vidljivost') return 'Vidljivost · ' + (q.z.naslov || q.z.organizacija || q.z.kategorija) + ' (' + (q.datoteke || []).length + ' dat.)';
        if (q.tip === 'prijave') return 'Prijave · ' + q.ime;
        if (q.tip === 'prijaveMjesec') return 'Mjesečna prijava · ' + q.ime;
        if (q.tip === 'prijavaOsobe') return 'Prijava osobe · ' + q.ime;
        if (q.tip === 'obrasci') return q.ime;
        if (q.tip === 'kalendar') return q.ime;
        return q.ime;
      };
      var html = '<h2>Slanje</h2><div class="card"><div class="naslovTaba"><h3>' + (ceka.length ? 'Čeka slanje: ' + ceka.length : 'Sve je poslano ✓') + '</h3></div>' +
        (!naMrezi() ? '<div class="obavijest warn">Mobitel nije na internetu. Sve je sigurno spremljeno na mobitelu i poslat će se samo čim se spojite.</div>' : '') +
        (red.length ? '<ul class="popis">' + red.slice(0, 40).map(function (q) { q.naziv = opis(q); return stavkaRedaHtml(q.tip === 'prijave' || q.tip === 'prijaveMjesec' || q.tip === 'prijavaOsobe' || q.tip === 'obrasci' ? I.lista : q.vrsta === 'video' ? I.video : I.foto, q); }).join('') + '</ul>' : '') +
        '<div class="btnrow one"><button class="btn primary" id="sSada">Pošalji sada</button></div>' +
        (pr ? '<p class="muted small">Zauzeto na mobitelu: ' + mb(pr.usage || 0) + '</p>' : '') + '</div>';
      html += '<div class="card"><h3>Povezivanje s Driveom</h3>' +
        '<label class="polje" for="pUrl">Adresa web-aplikacije (…/exec)</label><input class="unos" id="pUrl" value="' + esc(p.url || '') + '" placeholder="https://script.google.com/macros/s/…/exec">' +
        '<label class="polje" for="pTok">Pristupni ključ</label><input class="unos" id="pTok" value="' + esc(p.token || '') + '" autocomplete="off">' +
        '<div class="btnrow"><button class="btn gold" id="pSpremiP">Spremi</button><button class="btn ghost" id="pTest">Provjeri vezu</button></div><div id="pTestRez"></div></div>';
      html += '<div class="card"><h3>Podaci za rad bez interneta</h3><p class="muted small">Kalendar aktivnosti (prošli, ovaj i sljedeći mjesec) i popis korisnika spremaju se na mobitel. Osvježite prije odlaska na teren.</p>' +
        '<div class="btnrow one"><button class="btn ghost" id="pPreuzmi">Preuzmi / osvježi podatke</button></div><div id="pPreuzmiRez"></div></div>';
      html += '<div class="card"><h3>Instalacija na mobitel</h3><p class="small">Android (Chrome): izbornik ⋮ → <b>Dodaj na početni zaslon / Instaliraj aplikaciju</b>. iPhone (Safari): Dijeli → <b>Dodaj na početni zaslon</b>.</p>' +
        '<p class="muted small">Verzija ' + VERZIJA_APP + '</p></div>';
      $('#app').innerHTML = html;
      $$('[data-ponovi]').forEach(function (b) { b.onclick = function () { ponovi(b.getAttribute('data-ponovi')); }; });
      $$('[data-makni]').forEach(function (b) { b.onclick = function () { makniIzReda(b.getAttribute('data-makni')); }; });
      $('#sSada').onclick = function () {
        ZP.redSvi().then(function (svi) { return Promise.all(svi.filter(function (q) { return q.status === 'greska'; }).map(function (q) { q.status = 'ceka'; q.pokusaja = 0; return ZP.redSpremi(q); })); })
          .then(function () { ZP.pokreni(); });
      };
      $('#pSpremiP').onclick = function () {
        ZP.kesSpremi('postavke', { url: $('#pUrl').value.trim(), token: $('#pTok').value.trim() }).then(function () { toast('Spremljeno.'); ZP.pokreni(); });
      };
      $('#pTest').onclick = function () {
        ZP.kesSpremi('postavke', { url: $('#pUrl').value.trim(), token: $('#pTok').value.trim() }).then(function () { return ZP.api('ping'); })
          .then(function (r) { $('#pTestRez').innerHTML = '<div class="obavijest ok">Veza radi ✓ (poslužitelj ' + esc(r.verzija) + ')</div>'; preuzmiPodatke(); })
          .catch(function (e) { $('#pTestRez').innerHTML = '<div class="obavijest bad">' + esc(e.message) + '</div>'; });
      };
      $('#pPreuzmi').onclick = preuzmiPodatke;
    });
  };
  S.osvjezi = null; S.naPromjenuReda = crtaj;
  crtaj();
}

/** Početak i trajanje provedbe iz tablice (list Postavke). */
function ucitajProjekt(svjeze) {
  return sKesom('projekt', 'postavkeProjekta', [], svjeze).then(function (p) {
    if (p && p.pocetak) PROJEKT.pocetak = p.pocetak;
    if (p && p.trajanje) PROJEKT.mjeseci = +p.trajanje;
    return p;
  }).catch(function () { return null; });
}

function preuzmiPodatke() {
  if (!naMrezi()) { toast('Potreban je internet.'); return Promise.resolve(); }
  var el = $('#pPreuzmiRez'); if (el) el.innerHTML = '<div class="spinner"></div>';
  var ym = danas().slice(0, 7);
  return Promise.all([ucitajProjekt(true), KS.osvjeziSve()]).then(function () { return Promise.all([terminiMjeseca(pomakniMj(ym, -1), true), terminiMjeseca(ym, true), terminiMjeseca(pomakniMj(ym, 1), true), korisnici(true),
    prijaveMjeseca(ym, true), sKesom('aktivnosti_prijave', 'aktivnostiPrijave', [], true).catch(function () { return []; }), sKesom('vid_pregled', 'vidljivostPregled', [new Date().getFullYear()], true)]).then(function (r) {
    if ($('#pPreuzmiRez')) $('#pPreuzmiRez').innerHTML = '<div class="obavijest ok">Spremljeno: ' + (r[0].length + r[1].length + r[2].length) + ' termina, ' + r[3].length + ' korisnika.</div>';
  }); }).catch(function (e) { if ($('#pPreuzmiRez')) $('#pPreuzmiRez').innerHTML = '<div class="obavijest bad">' + esc(e.message) + '</div>'; });
}

/* ═══ POKRETANJE ═════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', function () {
  $$('#tabs button').forEach(function (b) { b.onclick = function () { postaviTab(b.getAttribute('data-tab')); }; });
  $('#mreza').onclick = function () { postaviTab('slanje'); };
  // datoteka ispuštena bilo gdje na stranici: ne otvaraj je u pregledniku nego je dodaj gdje ima smisla
  document.addEventListener('dragover', function (e) { if (imaDatoteka(e)) { e.preventDefault(); e.dataTransfer.dropEffect = ciljUmetanja() ? 'copy' : 'none'; } });
  document.addEventListener('drop', function (e) {
    if (!imaDatoteka(e)) return;
    e.preventDefault();
    var f = Array.prototype.slice.call(e.dataTransfer.files || []);
    var c = ciljUmetanja();
    if (!f.length) return;
    if (!c) { toast('Otvorite termin (Provedba) ili novi element vidljivosti pa ispustite datoteku.'); return; }
    c(f, false);
  });
  // Ctrl+V: snimka zaslona (ili kopirana datoteka) iz međuspremnika
  document.addEventListener('paste', function (e) {
    var f = datotekeIzMedjuspremnika(e.clipboardData);
    if (!f.length) return;                       // običan tekst – normalno lijepljenje
    var c = ciljUmetanja();
    if (!c) { toast('Otvorite termin (Provedba) ili novi element vidljivosti pa zalijepite sliku.'); return; }
    e.preventDefault();
    var uNapomenu = !!(e.target && e.target.closest && e.target.closest('#sek-napomena'));
    c(f, uNapomenu);
  });
  window.addEventListener('online', function () { osvjeziStanjeMreze(); ZP.pokreni(); if (S.osvjezi) S.osvjezi(); });
  window.addEventListener('offline', osvjeziStanjeMreze);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) ZP.pokreni(); });
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      if (reg.periodicSync) reg.periodicSync.register('zzbs-red', { minInterval: 3600 * 1000 }).catch(function () {});
    }).catch(function () {});
  }
  ZP.kesUzmi('projekt').then(function (k) { if (k && k.r) { if (k.r.pocetak) PROJEKT.pocetak = k.r.pocetak; if (k.r.trajanje) PROJEKT.mjeseci = +k.r.trajanje; } }).catch(function () {});
  KS.pocetniPodaci();
  // Poveznica za povezivanje: …/zzbs/#veza=<base64 JSON {url, token}> – upiše adresu i ključ, pa ukloni oznaku iz adrese
  var vezaIzPoveznice = (function () {
    var m = String(location.hash || '').match(/[#&]veza=([^&]+)/);
    if (!m) return Promise.resolve(false);
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    try {
      var v = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(m[1]).replace(/-/g, '+').replace(/_/g, '/')))));
      if (!v.url || !v.token) return Promise.resolve(false);
      return ZP.kesSpremi('postavke', { url: v.url, token: v.token }).then(function () { return ZP.kesSpremi('zadnjePreuzimanje', 0); })
        .then(function () { toast('Aplikacija je povezana s Google Diskom projekta ✓', 4000); return true; });
    } catch (e) { toast('Poveznica za povezivanje nije ispravna.'); return Promise.resolve(false); }
  })();
  vezaIzPoveznice.then(function () { return ZP.postavke(); }).then(function (p) {
    osvjeziStanjeMreze();
    if (!p.url || !p.token) { postaviTab('kalendar'); toast('Aplikacija još nije povezana s Google Diskom (kartica Slanje). Kalendar radi i bez veze.', 5000); return; }
    postaviTab('kalendar');
    ZP.pokreni();
    ZP.kesUzmi('zadnjePreuzimanje').then(function (z) {
      if (naMrezi() && (!z || Date.now() - z > 6 * 3600 * 1000)) preuzmiPodatke().then(function () { ZP.kesSpremi('zadnjePreuzimanje', Date.now()); });
    });
  });
  window.addEventListener('beforeunload', function (e) {
    if (S.glas) { try { S.glas.stop(); } catch (x) {} }
  });
});
