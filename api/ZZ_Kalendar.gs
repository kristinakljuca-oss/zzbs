/**
 * ZAJEDNO ZA BOLJE SUTRA – mjesečni kalendar aktivnosti
 * Kalendar u aplikaciji upisuje termine u list „Termini”; iz njega rade Provedba, Prijave, Hodogram i Pregled
 * (ista logika kao u Zlatnom pulsu). PDF kalendara sprema se u „Kalendari aktivnosti” i kopira u mapu svakog termina.
 */
var ZZ_KAL_POLJA = { id: 'ID termina', datum: 'Datum', od: 'Početak', do: 'Završetak', sifra: 'Šifra', naziv: 'Aktivnost', kratko: 'Kratki naziv',
  lok: 'Lokacija', lokacija: 'Mjesto održavanja', voditelj: 'Voditelj', aktivan: 'Aktivan', status: 'Status', boja: 'Boja', web: 'Web', opis: 'Opis',
  redaka: 'Redaka', izvor: 'Izvor', azurirano: 'Ažurirano' };

function zzKalList_() {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID), sh = ss.getSheetByName(SHEET_TERMINI);
  if (!sh) {
    sh = ss.insertSheet(SHEET_TERMINI);
    sh.getRange(1, 1, 1, ZZ_LISTOVI.Termini.length).setValues([ZZ_LISTOVI.Termini]).setFontWeight('bold').setBackground('#5B2A1A').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
  var zag = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(function (h) { return String(h).trim(); });
  var nedostaje = ZZ_LISTOVI.Termini.filter(function (h) { return zag.indexOf(h) < 0; });
  if (nedostaje.length) {
    sh.getRange(1, zag.length + 1, 1, nedostaje.length).setValues([nedostaje]).setFontWeight('bold').setBackground('#5B2A1A').setFontColor('#ffffff');
    zag = zag.concat(nedostaje);
  }
  return { sh: sh, zag: zag };
}

/** Kratka lokacija za mape i prijave (MUH / Dubrava / ostalo). */
function zzLokKratko_(t) {
  var s = String(t || '').toLowerCase();
  if (/dubrav|gavazz/.test(s)) return 'Dubrava';
  if (/muh|preradov|matica/.test(s)) return 'MUH';
  return String(t || '').split(',')[0].trim() || 'MUH';
}

/** Termini mjeseca za kalendar. ym = 'YYYY-MM' */
function zzKalendarMjeseca_(ym) {
  var L = zzKalList_(), sh = L.sh, zag = L.zag, n = sh.getLastRow();
  if (n < 2) return [];
  var rng = sh.getRange(2, 1, n - 1, zag.length), v = rng.getValues(), p = rng.getDisplayValues();
  var ix = {}; Object.keys(ZZ_KAL_POLJA).forEach(function (k) { ix[k] = zag.indexOf(ZZ_KAL_POLJA[k]); });
  var out = [];
  for (var r = 0; r < v.length; r++) {
    var d = v[r][ix.datum];
    if (!(d instanceof Date)) { if (!d) continue; d = new Date(d); if (isNaN(d)) continue; }
    var datum = Utilities.formatDate(d, TZ, 'yyyy-MM-dd');
    if (ym && datum.slice(0, 7) !== ym) continue;
    var o = {};
    Object.keys(ix).forEach(function (k) { if (ix[k] >= 0) o[k] = String(p[r][ix[k]]); });
    o.datum = datum;
    o.od = fmtVrijeme_(o.od); o.do = fmtVrijeme_(o.do);
    if (!o.id) o.id = Utilities.formatDate(d, TZ, 'yyyyMMdd') + '-' + (r + 2);
    o.obrisano = String(o.aktivan || '').toUpperCase() === 'NE';
    o.web = !/^(ne|false)$/i.test(String(o.web || ''));
    if (!o.lokacija) o.lokacija = o.lok || '';
    out.push(o);
  }
  return out;
}

/** Spremi (dodaj ili izmijeni) termine iz kalendara. zapisi = [{id, datum, od, do, sifra, naziv, lokacija, voditelj, opis, boja, web, redaka, status, obrisano, izvor}] */
function zzKalendarSpremi_(zapisi) {
  zapisi = zapisi || [];
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) throw new Error('Sustav je zauzet, pokušajte ponovno.');
  try {
    var L = zzKalList_(), sh = L.sh, zag = L.zag, n = sh.getLastRow();
    var cId = zag.indexOf('ID termina');
    var ids = n > 1 ? sh.getRange(2, cId + 1, n - 1, 1).getValues().map(function (x) { return String(x[0]); }) : [];
    var novi = [], izmj = 0;
    zapisi.forEach(function (z) {
      if (!z || !z.id || !z.datum) return;
      var o = {
        'ID termina': String(z.id), 'Datum': zpPodne_(z.datum), 'Početak': z.od || '', 'Završetak': z.do || '', 'Šifra': z.sifra || '',
        'Aktivnost': z.naziv || '', 'Kratki naziv': '', 'Lokacija': zzLokKratko_(z.lokacija), 'Mjesto održavanja': z.lokacija || '',
        'Voditelj': z.voditelj || '', 'Aktivan': z.obrisano ? 'NE' : 'DA', 'Status': z.status || 'Planirano', 'Boja': z.boja || '',
        'Web': z.web === false || z.web === 'false' ? 'NE' : 'DA', 'Opis': z.opis || '', 'Redaka': z.redaka || '', 'Izvor': z.izvor || 'aplikacija – kalendar',
        'Ažurirano': z.azurirano || new Date().toISOString()
      };
      var red = zag.map(function (h) { return o.hasOwnProperty(h) ? o[h] : null; });
      var i = ids.indexOf(String(z.id));
      if (i >= 0) {
        var raspon = sh.getRange(i + 2, 1, 1, zag.length), staro = raspon.getValues()[0];
        raspon.setValues([red.map(function (x, j) { return x === null ? staro[j] : x; })]);
        izmj++;
      } else { novi.push(red.map(function (x) { return x === null ? '' : x; })); ids.push(String(z.id)); }
    });
    if (novi.length) {
      var start = sh.getLastRow() + 1;
      sh.getRange(start, 1, novi.length, zag.length).setValues(novi);
      sh.getRange(start, zag.indexOf('Datum') + 1, novi.length, 1).setNumberFormat('dd.mm.yyyy');
      sh.getRange(start, zag.indexOf('Početak') + 1, novi.length, 2).setNumberFormat('@');
    }
    return { dodano: novi.length, izmijenjeno: izmj };
  } finally {
    lock.releaseLock();
  }
}

/** PDF mjesečnog kalendara (HTML iz aplikacije) → „Kalendari aktivnosti/Kalendar_aktivnosti_<mjesec>_<godina>.pdf”. */
function zzKalendarPdf_(ym, html) {
  if (!html) throw new Error('Prazan kalendar.');
  var p = String(ym).split('-'), mj = MJESECI[Number(p[1]) - 1];
  var naziv = 'Kalendar_aktivnosti_' + mj + '_' + p[0] + '.pdf';
  var mapa = podmapa_(korijen_(), KALENDARI_FOLDER_NAME);
  var st = mapa.getFilesByName(naziv); while (st.hasNext()) st.next().setTrashed(true);
  var dok = '<html><head><meta charset="utf-8"><style>@page{size:A4 landscape;margin:8mm}</style></head><body style="font-family:Arial,sans-serif;">' + html + '</body></html>';
  var f = mapa.createFile(Utilities.newBlob(dok, 'text/html', 'k.html').getAs('application/pdf').setName(naziv));
  return { url: f.getUrl(), naziv: naziv, id: f.getId() };
}
