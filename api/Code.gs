/**
 * ZAJEDNO ZA BOLJE SUTRA – API mobilne aplikacije (logika preuzeta iz aplikacije Zlatni puls)
 * Prikupljanje dokaza provedbe (fotografije, video, potpisne liste) po terminima iz kalendara aktivnosti.
 *
 * Projekt: Zajedno za bolje sutra (SF.3.4.08.06.0096) · Matica umirovljenika Hrvatske
 * Postavljanje: pokrenite funkciju  postavi  (datoteka ZZ_Postavljanje.gs).
 */

// ─── POSTAVKE ────────────────────────────────────────────────────────────────
// Tablica „Zajedno za bolje sutra – baza” – ID se upisuje sam kad se pokrene  postavi.
var SPREADSHEET_ID = PropertiesService.getScriptProperties().getProperty('TABLICA_ID') || '';
// Glavna mapa na Driveu – izrađuje se sama pri prvom pokretanju.
var ROOT_FOLDER_NAME = 'Zajedno za bolje sutra – provedba';
var USLUGE_FOLDER_NAME = '1. Provedba usluga';
var KALENDARI_FOLDER_NAME = 'Kalendari aktivnosti';

var SHEET_TERMINI = 'Termini';
var SHEET_PROVEDBA = 'Provedba';
var SHEET_MAPIRANJE = 'Provedba_mape';

var TZ = 'Europe/Zagreb';
var MJESECI = ['siječanj', 'veljača', 'ožujak', 'travanj', 'svibanj', 'lipanj',
  'srpanj', 'kolovoz', 'rujan', 'listopad', 'studeni', 'prosinac'];

// Mapiranje šifri aktivnosti na mape u „1. Provedba usluga” (šifre s potpisnih lista ZZBS).
// Može se mijenjati u listu „Provedba_mape” – list ima prednost pred ovim popisom.
// [Šifra, Kratki naziv (prazno = sve), Putanja, Kratica, Podmapa po lokaciji, Lokacija u nazivu]
var ZADANO_MAPIRANJE = [
  ['A.1.1', '', 'A.1 EDUKACIJE OCD/A.1.1. Audio priče, podcasti i glazba', 'A1.1_Audio_price', 'NE', 'NE'],
  ['A.1.2', '', 'A.1 EDUKACIJE OCD/A.1.2. Umjetna inteligencija', 'A1.2_Umjetna_inteligencija', 'NE', 'NE'],
  ['A.1.3', '', 'A.1 EDUKACIJE OCD/A.1.3. Psihološko razumijevanje starenja', 'A1.3_Psihologija_starenja', 'NE', 'NE'],
  ['A.1.4', '', 'A.1 EDUKACIJE OCD/A.1.4. Komunikacija sa svrhom', 'A1.4_Komunikacija', 'NE', 'NE'],
  ['A.1.5', '', 'A.1 EDUKACIJE OCD/A.1.5. Mentalna vitalnost i motivacija', 'A1.5_Mentalna_vitalnost', 'NE', 'NE'],
  ['A.1.6', '', 'A.1 EDUKACIJE OCD/A.1.6. Samoregulacija i briga o sebi', 'A1.6_Samoregulacija', 'NE', 'NE'],
  ['A.1.7', '', 'A.1 EDUKACIJE OCD/A.1.7. Horizontalna pitanja', 'A1.7_Horizontalna_pitanja', 'NE', 'NE'],
  ['A.2.1.A', '', 'A.2 PROGRAM AKTIVNOG STARENJA/A.2.1. Informatička pismenost/A.2.1.A Početni tečaj informatike', 'PTI', 'NE', 'NE'],
  ['A.2.1.B', '', 'A.2 PROGRAM AKTIVNOG STARENJA/A.2.1. Informatička pismenost/A.2.1.B Napredni tečaj informatike', 'NTI', 'NE', 'NE'],
  ['A.2.1.C', '', 'A.2 PROGRAM AKTIVNOG STARENJA/A.2.1. Informatička pismenost/A.2.1.C Radionice pametnih uređaja', 'RPU', 'NE', 'NE'],
  ['A.2.2.1.A', '', 'A.2 PROGRAM AKTIVNOG STARENJA/A.2.2.1. Sport i vježbe/A.2.2.1.A Tečaj nordijskog hodanja', 'NH', 'NE', 'NE'],
  ['A.2.2.1.B', '', 'A.2 PROGRAM AKTIVNOG STARENJA/A.2.2.1. Sport i vježbe/A.2.2.1.B Sportsko-rekreativne radionice', 'SRR', 'DA', 'DA'],
  ['A.2.2.1.C', '', 'A.2 PROGRAM AKTIVNOG STARENJA/A.2.2.1. Sport i vježbe/A.2.2.1.C Grupne vježbe', 'GV', 'DA', 'DA'],
  ['A.2.2.A', '', 'A.2 PROGRAM AKTIVNOG STARENJA/A.2.2.2. Izleti i kreativne radionice/A.2.2.A Jednodnevni izlet', 'IZLET', 'NE', 'NE'],
  ['A.2.2.B', '', 'A.2 PROGRAM AKTIVNOG STARENJA/A.2.2.2. Izleti i kreativne radionice/A.2.2.B Kreativne radionice', 'KR', 'DA', 'DA'],
  ['A.2.3', '', 'A.2 PROGRAM AKTIVNOG STARENJA/A.2.2.3. Javno-zdravstvene manifestacije', 'JZM', 'NE', 'NE'],
  ['A6', '', 'A.6 INDIVIDUALNA PRAVNA SAVJETOVANJA', 'PRAVNO', 'DA', 'DA'],
  ['A7', '', 'A.7 INFORMIRANJE – INFO KUTAK', 'IK', 'DA', 'DA'],
  ['UP', '', 'UP UPRAVLJANJE PROJEKTOM/Tjedni sastanci koordinatora', 'SASTANAK', 'NE', 'NE']
];

var LOKACIJA_KRATICE = { 'MUH': 'MUH', 'Dubrava': 'DUB' };

// ─── IZVJEŠTAJNA RAZDOBLJA (ZNS) ────────────────────────────────────────────
// Svaka mapa termina sprema se u: <usluga>/<lokacija>/<ZNS razdoblje>/<mjesec>/<termin>
// ZNS razdoblja traju po 3 mjeseca od početka provedbe projekta (list „Postavke”, ključ POCETAK_PROJEKTA).
var ZZ_POCETAK_KES = null;
function pocetakProjekta_() {
  if (ZZ_POCETAK_KES) return new Date(ZZ_POCETAK_KES);
  var d = new Date(2026, 4, 25);
  try {
    zpCitaj_('Postavke').redovi.forEach(function (r) {
      if (String(r['Ključ']).trim() !== 'POCETAK_PROJEKTA') return;
      var v = r['Vrijednost'], t = String(r['Vrijednost#t'] || v || '').trim(), m;
      if (v instanceof Date) d = new Date(v.getFullYear(), v.getMonth(), v.getDate());
      else if ((m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) d = new Date(+m[1], +m[2] - 1, +m[3]);
      else if ((m = t.match(/^(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})/))) d = new Date(+m[3], +m[2] - 1, +m[1]);
    });
  } catch (e) {}
  ZZ_POCETAK_KES = d.getTime();
  return new Date(d);
}

/** Vraća { zns: 'ZNS2_1.11.2026.-31.1.2027.', mjesec: 'studeni26', n: 2 } za datum termina. */
function znsMjesec_(d) {
  var p = pocetakProjekta_();
  var dan = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  var n = 1, od = new Date(p);
  var doo = new Date(p.getFullYear(), p.getMonth() + 3, p.getDate() - 1);
  while (dan > doo) { n++; od = new Date(doo.getFullYear(), doo.getMonth(), doo.getDate() + 1); doo = new Date(od.getFullYear(), od.getMonth() + 3, od.getDate() - 1); }
  var zns = 'ZNS' + n + '_' + od.getDate() + '.' + (od.getMonth() + 1) + '.' + od.getFullYear() + '.-' + doo.getDate() + '.' + (doo.getMonth() + 1) + '.' + doo.getFullYear() + '.';
  return { zns: zns, mjesec: MJESECI[d.getMonth()] + String(d.getFullYear()).slice(2), n: n };
}

// ─── WEB APLIKACIJA ─────────────────────────────────────────────────────────
function doGet(e) {
  // Ovaj projekt služi samo kao API za mobilnu aplikaciju (doPost u ZP_Api.gs).
  return ContentService.createTextOutput('Zajedno za bolje sutra – API za mobilnu aplikaciju. Aplikacija: GitHub Pages.');
}

function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

// ─── TERMINI ────────────────────────────────────────────────────────────────
/** Vraća termine između dva datuma (YYYY-MM-DD, uključivo) sa stanjem predanih dokaza. */
function apiTermini(od, doDatuma) {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sh = ss.getSheetByName(SHEET_TERMINI);
  if (!sh) throw new Error('U tablici nema lista „' + SHEET_TERMINI + '”.');
  var rng = sh.getDataRange();
  var vals = rng.getValues();
  var prikaz = rng.getDisplayValues();   // vrijeme čitamo kao tekst (izbjegava pomak sati kod ćelija s vremenom)
  var head = vals[0].map(function (h) { return String(h).trim().toLowerCase(); });
  function col(names) {
    for (var i = 0; i < names.length; i++) {
      var ix = head.indexOf(names[i]);
      if (ix >= 0) return ix;
    }
    return -1;
  }
  var c = {
    datum: col(['datum']),
    pocetak: col(['početak', 'pocetak', 'vrijeme']),
    zavrsetak: col(['završetak', 'zavrsetak']),
    sifra: col(['šifra', 'sifra']),
    aktivnost: col(['aktivnost', 'naziv aktivnosti']),
    lokacija: col(['lokacija']),
    kratko: col(['kratki naziv']),
    mjesto: col(['mjesto održavanja', 'mjesto']),
    voditelj: col(['voditelj', 'voditelj/ica', 'voditeljica']),
    kljuc: col(['id termina', 'ključ datuma i rednog broja', 'ključ', 'id']),
    aktivan: col(['aktivan'])
  };
  var voditelji = citajVoditelje_(ss);
  var dOd = od ? parseYmd_(od) : null;
  var dDo = doDatuma ? parseYmd_(doDatuma) : null;
  var stanje = citajEvidenciju_();
  var out = [];
  for (var r = 1; r < vals.length; r++) {
    var row = vals[r];
    if (c.aktivan >= 0 && String(row[c.aktivan]).trim().toUpperCase() === 'NE') continue;
    var d = row[c.datum];
    if (!(d instanceof Date)) { if (!d) continue; d = new Date(d); if (isNaN(d)) continue; }
    var dd = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    if (dOd && dd < dOd) continue;
    if (dDo && dd > dDo) continue;
    var t = {
      kljuc: c.kljuc >= 0 && row[c.kljuc] ? String(row[c.kljuc]) : Utilities.formatDate(dd, TZ, 'yyyyMMdd') + '-' + r,
      datum: Utilities.formatDate(dd, TZ, 'yyyy-MM-dd'),
      pocetak: fmtVrijeme_(c.pocetak >= 0 ? prikaz[r][c.pocetak] : ''),
      zavrsetak: fmtVrijeme_(c.zavrsetak >= 0 ? prikaz[r][c.zavrsetak] : ''),
      sifra: c.sifra >= 0 ? String(row[c.sifra]).trim() : '',
      aktivnost: c.aktivnost >= 0 ? String(row[c.aktivnost]).trim() : '',
      lokacija: c.lokacija >= 0 ? String(row[c.lokacija]).trim() : '',
      kratko: c.kratko >= 0 ? String(row[c.kratko]).trim() : '',
      mjesto: c.mjesto >= 0 ? String(row[c.mjesto]).trim() : '',
      voditelj: c.voditelj >= 0 ? String(row[c.voditelj]).trim() : ''
    };
    if (!t.voditelj) t.voditelj = voditelji[t.sifra + '|' + t.lokacija] || voditelji[t.sifra + '|'] || '';
    t.stanje = stanje[t.kljuc] || null;
    out.push(t);
  }
  out.sort(function (a, b) { return (a.datum + a.pocetak).localeCompare(b.datum + b.pocetak); });
  return out;
}

/** Voditelji iz lista Aktivnosti: stupci „Voditelj – <lokacija>” i „Voditelj”. */
function citajVoditelje_(ss) {
  var out = {};
  try {
    var sh = ss.getSheetByName('Aktivnosti');
    if (!sh) return out;
    var v = sh.getDataRange().getDisplayValues();
    var h = v[0].map(function (x) { return String(x).trim(); });
    var cS = h.indexOf('Šifra');
    if (cS < 0) return out;
    for (var r = 1; r < v.length; r++) {
      var sifra = String(v[r][cS]).trim();
      if (!sifra) continue;
      h.forEach(function (naslov, i) {
        var m = naslov.match(/^Voditelj(?:\s*[–-]\s*(.+))?$/);
        if (m && String(v[r][i]).trim()) out[sifra + '|' + (m[1] ? m[1].trim() : '')] = String(v[r][i]).trim();
      });
    }
  } catch (e) {}
  return out;
}

/** Popis šifri iz mapiranja – za ručni unos termina koji nije u kalendaru. */
function apiAktivnosti() {
  return citajMapiranje_().map(function (m) {
    return { sifra: m.sifra, kratko: m.kratko, putanja: m.putanja, kratica: m.kratica };
  });
}

// ─── MAPA TERMINA ───────────────────────────────────────────────────────────
/**
 * Pronalazi ili izrađuje mapu termina i vraća njezin sadržaj.
 * t = {kljuc, datum (YYYY-MM-DD), sifra, kratko, lokacija, aktivnost, mjesto, voditelj, pocetak, zavrsetak}
 */
function apiOtvoriTermin(t) {
  var m = nadjiMapiranje_(t.sifra, t.kratko);
  var d = parseYmd_(t.datum);
  var datumKratko = d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear();      // 20.8.2026
  var lok = lokacijaKratica_(t.lokacija === 'Izlet' ? (t.mjesto || t.lokacija) : t.lokacija);   // izlet: mapa po odredištu
  var baza = m.kratica + (m.lokacijaUNazivu && lok ? '_' + lok : '');                    // KR_Rugvica
  var nazivMape = baza + '_' + datumKratko;                                               // KR_Rugvica_20.8.2026

  var zm = znsMjesec_(d);                                                                 // ZNS2_26.8.-25.11.2026 / listopad26
  var folder = mapaPutanje_(m.putanja);
  if (m.podmapaLokacije && lok) folder = podmapa_(folder, baza);
  folder = podmapa_(podmapa_(folder, zm.zns), zm.mjesec);
  folder = podmapa_(folder, nazivMape);

  kopirajKalendar_(folder, d);
  var info = sadrzajMape_(folder);
  info.folderId = folder.getId();
  info.folderUrl = folder.getUrl();
  info.nazivMape = nazivMape;
  info.putanja = m.putanja + (m.podmapaLokacije && lok ? '/' + baza : '') + '/' + zm.zns + '/' + zm.mjesec + '/' + nazivMape;
  info.prefiks = nazivMape;                                                               // za fotografije i video
  info.prefiksPotpisne = baza + '_' + pad2_(d.getDate()) + '.' + pad2_(d.getMonth() + 1) + '.' + d.getFullYear();
  zapisiEvidenciju_(t, info);
  return info;
}

/** Osvježava i vraća sadržaj mape (nakon predaje). */
function apiStanjeMape(folderId, t) {
  var folder = DriveApp.getFolderById(folderId);
  var info = sadrzajMape_(folder);
  info.folderId = folderId;
  info.folderUrl = folder.getUrl();
  if (t) zapisiEvidenciju_(t, info);
  return info;
}

/**
 * Rezervira sljedeće nazive datoteka (redni brojevi _01, _02 … zajednički za
 * fotografije i video; potpisne liste imaju svoj niz).
 * vrsta: 'media', 'napomena' (privitak napomene: Napomena_<mapa>_01.ext, vlastiti niz) ili 'potpisna'; ext: 'jpg', 'mp4', 'pdf'…
 */
function apiRezervirajNaziv(folderId, prefiks, vrsta, ext) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var cache = CacheService.getScriptCache();
    var key = 'n_' + vrsta + '_' + folderId;
    var folder = DriveApp.getFolderById(folderId);
    var it = folder.getFiles();
    var max = 0;
    var postojece = {};
    while (it.hasNext()) {
      var n = it.next().getName();
      postojece[n.toLowerCase()] = true;
      if (vrsta === 'media' || vrsta === 'napomena') {
        var mm = n.match(/_(\d{2,3})\.[a-z0-9]+$/i);
        if (mm && n.indexOf(prefiks) === 0) max = Math.max(max, parseInt(mm[1], 10));
      } else {
        if (n.indexOf(prefiks) === 0 && /\.pdf$/i.test(n)) {
          var mp = n.match(/_(\d)\.pdf$/i);
          max = Math.max(max, mp ? parseInt(mp[1], 10) : 1);
        }
      }
    }
    var c = parseInt(cache.get(key) || '0', 10);
    var next = Math.max(max, c) + 1;
    cache.put(key, String(next), 21600);
    var naziv;
    if (vrsta === 'media' || vrsta === 'napomena') {
      naziv = prefiks + '_' + pad2_(next) + '.' + ext;
      while (postojece[naziv.toLowerCase()]) { next++; naziv = prefiks + '_' + pad2_(next) + '.' + ext; }   // nikad ne prepisuj postojeće
      cache.put(key, String(next), 21600);
    }
    else naziv = prefiks + (next === 1 ? '' : '_' + next) + '.' + ext;
    return naziv;
  } finally {
    lock.releaseLock();
  }
}

// ─── PREDAJA DATOTEKA ───────────────────────────────────────────────────────
/** Mala datoteka (fotografija, PDF) u jednom komadu, base64. */
function apiSpremiDatoteku(folderId, naziv, mime, b64) {
  var blob = Utilities.newBlob(Utilities.base64Decode(b64), mime, naziv);
  var f = DriveApp.getFolderById(folderId).createFile(blob);
  return { id: f.getId(), naziv: f.getName(), url: f.getUrl() };
}

/** Početak predaje velike datoteke (video) u dijelovima – vraća ID sesije. */
function apiVelikaStart(folderId, naziv, mime, velicina) {
  var res = UrlFetchApp.fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true', {
    method: 'post',
    contentType: 'application/json; charset=UTF-8',
    headers: {
      Authorization: 'Bearer ' + ScriptApp.getOAuthToken(),
      'X-Upload-Content-Type': mime,
      'X-Upload-Content-Length': String(velicina)
    },
    payload: JSON.stringify({ name: naziv, parents: [folderId], mimeType: mime }),
    muteHttpExceptions: true
  });
  if (res.getResponseCode() !== 200) throw new Error('Drive nije otvorio predaju: ' + res.getContentText());
  var h = res.getAllHeaders();
  var url = h.Location || h.location;
  var id = Utilities.getUuid();
  CacheService.getScriptCache().put('up_' + id, url, 21600);
  return id;
}

/** Jedan dio velike datoteke. start = bajt od kojeg počinje, ukupno = veličina cijele datoteke. */
function apiVelikaDio(sesija, b64, start, ukupno) {
  var url = CacheService.getScriptCache().get('up_' + sesija);
  if (!url) throw new Error('Sesija predaje je istekla. Pokušajte ponovno.');
  var bytes = Utilities.base64Decode(b64);
  var kraj = start + bytes.length - 1;
  var res = UrlFetchApp.fetch(url, {
    method: 'put',
    contentType: 'application/octet-stream',
    headers: { 'Content-Range': 'bytes ' + start + '-' + kraj + '/' + ukupno },
    payload: bytes,
    muteHttpExceptions: true,
    followRedirects: false
  });
  var code = res.getResponseCode();
  if (code === 308) return { gotovo: false };
  if (code === 200 || code === 201) {
    var j = JSON.parse(res.getContentText());
    CacheService.getScriptCache().remove('up_' + sesija);
    return { gotovo: true, id: j.id, naziv: j.name };
  }
  throw new Error('Greška pri predaji dijela (' + code + '): ' + res.getContentText().slice(0, 300));
}

/** Briše (premješta u smeće) datoteku koju je korisnica greškom predala. */
function apiObrisi(fileId) {
  DriveApp.getFileById(fileId).setTrashed(true);
  return true;
}

/** ZIP svih dokaza termina (uz mapu, isti naziv). */
function apiZip(folderId) {
  var folder = DriveApp.getFolderById(folderId);
  var it = folder.getFiles();
  var blobs = [], ukupno = 0;
  while (it.hasNext()) {
    var f = it.next();
    if (/\.zip$/i.test(f.getName())) continue;
    ukupno += f.getSize();
    blobs.push(f.getBlob());
  }
  if (!blobs.length) throw new Error('Mapa je prazna.');
  if (ukupno > 45 * 1024 * 1024) {
    return { prevelik: true, url: folder.getUrl(),
      poruka: 'Datoteke zajedno imaju ' + Math.round(ukupno / 1048576) + ' MB, a Google Apps Script može složiti ZIP do oko 45 MB. Otvorite mapu na Driveu i odaberite „Preuzmi” – Drive će sam napraviti ZIP.' };
  }
  var naziv = folder.getName() + '.zip';
  var parent = folder.getParents().next();
  var stari = parent.getFilesByName(naziv);
  while (stari.hasNext()) stari.next().setTrashed(true);
  var zip = parent.createFile(Utilities.zip(blobs, naziv));
  return { prevelik: false, url: zip.getUrl(), naziv: naziv };
}

/** Popis termina (od–do) kojima nešto nedostaje – iz lista „Provedba”. */
function apiNepotpuni(od, doDatuma) {
  return apiTermini(od, doDatuma).filter(function (t) {
    return !t.stanje || t.stanje.status !== 'POTPUNO';
  });
}

// ─── POMOĆNE: DRIVE ─────────────────────────────────────────────────────────
function korijen_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('ROOT_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  var nad = zzNadmapa_(), it = nad.getFoldersByName(ROOT_FOLDER_NAME);
  var f = it.hasNext() ? it.next() : nad.createFolder(ROOT_FOLDER_NAME);
  props.setProperty('ROOT_ID', f.getId());
  return f;
}

/** Mapa u kojoj aplikacija drži sve svoje mape i tablicu: <ZZ_NADMAPA_ID>/APLIKACIJA (ili korijen Diska ako nije zadana). */
function zzNadmapa_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('NADMAPA_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  var zad = (typeof ZZ_NADMAPA_ID !== 'undefined' && ZZ_NADMAPA_ID) ? ZZ_NADMAPA_ID : '';
  var f = DriveApp.getRootFolder();
  if (zad) f = podmapa_(DriveApp.getFolderById(zad), (typeof ZZ_NADMAPA_NAZIV !== 'undefined' && ZZ_NADMAPA_NAZIV) || 'APLIKACIJA');
  props.setProperty('NADMAPA_ID', f.getId());
  return f;
}

function podmapa_(parent, name) {
  var it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

function mapaPutanje_(putanja) {
  var f = podmapa_(korijen_(), USLUGE_FOLDER_NAME);
  putanja.split('/').forEach(function (p) { if (p.trim()) f = podmapa_(f, p.trim()); });
  return f;
}

function sadrzajMape_(folder) {
  var it = folder.getFiles();
  var dat = [];
  var s = { fotografije: 0, video: 0, potpisne: 0, izvjesce: false, kalendar: false };
  while (it.hasNext()) {
    var f = it.next();
    var n = f.getName(), mime = f.getMimeType(), preciac = false;
    if (mime === 'application/vnd.google-apps.shortcut') { preciac = true; try { mime = f.getTargetMimeType() || mime; } catch (e) {} }
    var vrsta = 'ostalo';
    if (/^Kalendar_aktivnosti/i.test(n)) { vrsta = 'kalendar'; s.kalendar = true; }
    else if (/POTPISNA[ _]LISTA/i.test(n)) { vrsta = 'potpisna'; s.potpisne++; }
    else if (/_(IZVJ|UPITNICI)/i.test(n)) vrsta = 'dokaz';
    else if (/^Priprema_i_izvje/i.test(n)) { vrsta = 'izvjesce'; s.izvjesce = true; }
    else if (/^Napomena/i.test(n)) { vrsta = 'napomena'; s.napomena = (s.napomena || 0) + 1; }
    else if (/\.zip$/i.test(n)) vrsta = 'zip';
    else if (mime.indexOf('image/') === 0) { vrsta = 'foto'; s.fotografije++; }
    else if (mime.indexOf('video/') === 0 || /\.(mp4|mov|webm|3gp)$/i.test(n)) { vrsta = 'video'; s.video++; }
    else if (mime === 'application/pdf') { vrsta = 'potpisna'; s.potpisne++; }
    dat.push({ id: f.getId(), naziv: n, vrsta: vrsta, velicina: f.getSize(), url: f.getUrl(), poveznica: preciac || undefined });
  }
  dat.sort(function (a, b) { return a.naziv.localeCompare(b.naziv); });
  s.status = (s.fotografije >= 2 && s.video >= 1 && s.potpisne >= 1) ? 'POTPUNO' : 'NEPOTPUNO';
  return { datoteke: dat, stanje: s };
}

/** Kopira PDF kalendara za mjesec termina (iz mape „Kalendari aktivnosti”) ako već nije u mapi. */
function kopirajKalendar_(folder, d) {
  try {
    if (folder.searchFiles("title contains 'Kalendar_aktivnosti'").hasNext()) return;
    var kal = podmapa_(korijen_(), KALENDARI_FOLDER_NAME);
    var mj = MJESECI[d.getMonth()];
    var it = kal.getFiles(), najbolji = null;
    while (it.hasNext()) {
      var f = it.next();
      var n = f.getName().toLowerCase();
      if (n.indexOf(mj) >= 0 && n.indexOf(String(d.getFullYear())) >= 0 && /\.pdf$/.test(n)) {
        if (!najbolji || f.getLastUpdated() > najbolji.getLastUpdated()) najbolji = f;
      }
    }
    if (najbolji) najbolji.makeCopy(najbolji.getName(), folder);
  } catch (e) { /* kalendar nije obavezan */ }
}

// ─── POMOĆNE: MAPIRANJE ─────────────────────────────────────────────────────
function citajMapiranje_() {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sh = ss.getSheetByName(SHEET_MAPIRANJE);
  if (!sh) {
    sh = ss.insertSheet(SHEET_MAPIRANJE);
    sh.getRange(1, 1, 1, 6).setValues([['Šifra', 'Kratki naziv (prazno = svi)', 'Putanja mape', 'Kratica', 'Podmapa po lokaciji (DA/NE)', 'Lokacija u nazivu (DA/NE)']])
      .setFontWeight('bold').setBackground('#5B2A1A').setFontColor('#ffffff');
    sh.getRange(2, 1, ZADANO_MAPIRANJE.length, 6).setValues(ZADANO_MAPIRANJE);
    sh.setFrozenRows(1);
    sh.setColumnWidth(3, 620);
  }
  var v = sh.getDataRange().getValues().slice(1);
  return v.filter(function (r) { return r[0]; }).map(function (r) {
    return {
      sifra: String(r[0]).trim(), kratko: String(r[1] || '').trim(), putanja: String(r[2]).trim(),
      kratica: String(r[3]).trim(),
      podmapaLokacije: String(r[4]).trim().toUpperCase() === 'DA',
      lokacijaUNazivu: String(r[5]).trim().toUpperCase() === 'DA'
    };
  });
}

function nadjiMapiranje_(sifra, kratko) {
  var sve = citajMapiranje_();
  var s = String(sifra || '').replace(/\s/g, '');
  var k = String(kratko || '').toLowerCase();
  var tocno = sve.filter(function (m) { return m.sifra === s && m.kratko && m.kratko.toLowerCase() === k; })[0];
  if (tocno) return tocno;
  var opce = sve.filter(function (m) { return m.sifra === s && !m.kratko; })[0];
  if (opce) return opce;
  // Nepoznata šifra – mapa „Ostalo/<šifra>”.
  return { sifra: s, kratko: '', putanja: 'Ostalo/' + (s || 'bez šifre'), kratica: (s || 'AKT').replace(/\./g, ''), podmapaLokacije: false, lokacijaUNazivu: true };
}

function lokacijaKratica_(lok) {
  lok = String(lok || '').trim();
  if (!lok) return '';
  if (LOKACIJA_KRATICE[lok]) return LOKACIJA_KRATICE[lok];
  return lok.replace(/\s+/g, '_');
}

// ─── POMOĆNE: EVIDENCIJA (list „Provedba”) ──────────────────────────────────
var PROVEDBA_ZAGLAVLJE = ['Ključ', 'Datum', 'Vrijeme', 'Šifra', 'Aktivnost', 'Lokacija', 'Mjesto', 'Voditelj/ica',
  'Fotografije', 'Video', 'Potpisne liste', 'Priprema i izvješće', 'Status', 'Mapa', 'Zadnja izmjena'];

function listProvedba_() {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sh = ss.getSheetByName(SHEET_PROVEDBA);
  if (!sh) {
    sh = ss.insertSheet(SHEET_PROVEDBA);
    sh.getRange(1, 1, 1, PROVEDBA_ZAGLAVLJE.length).setValues([PROVEDBA_ZAGLAVLJE])
      .setFontWeight('bold').setBackground('#5B2A1A').setFontColor('#ffffff');
    sh.setFrozenRows(1);
    var r = sh.getRange('A2:O1000');
    var pravila = [
      SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=$M2="NEPOTPUNO"')
        .setBackground('#f8d7d3').setFontColor('#8a1c12').setRanges([r]).build(),
      SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=AND($M2="POTPUNO",$L2="NE")')
        .setBackground('#fdf1d2').setRanges([r]).build(),
      SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=AND($M2="POTPUNO",$L2="DA")')
        .setBackground('#dcefe0').setRanges([r]).build()
    ];
    sh.setConditionalFormatRules(pravila);
    sh.setColumnWidth(5, 240);
  }
  return sh;
}

function citajEvidenciju_() {
  var out = {};
  try {
    var sh = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_PROVEDBA);
    if (!sh || sh.getLastRow() < 2) return out;
    sh.getRange(2, 1, sh.getLastRow() - 1, PROVEDBA_ZAGLAVLJE.length).getValues().forEach(function (r) {
      if (!r[0]) return;
      out[String(r[0])] = { fotografije: r[8], video: r[9], potpisne: r[10], izvjesce: r[11] === 'DA', status: r[12] };
    });
  } catch (e) {}
  return out;
}

function zapisiEvidenciju_(t, info) {
  var sh = listProvedba_();
  var s = info.stanje;
  var red = [
    t.kljuc, parseYmd_(t.datum), (t.pocetak || '') + (t.zavrsetak ? '–' + t.zavrsetak : ''), t.sifra, t.aktivnost,
    t.lokacija, t.mjesto || '', t.voditelj || '', s.fotografije, s.video, s.potpisne, s.izvjesce ? 'DA' : 'NE',
    s.status, info.folderUrl ? '=HYPERLINK("' + info.folderUrl + '","otvori")' : '', new Date()
  ];
  var n = sh.getLastRow();
  var kljucevi = n > 1 ? sh.getRange(2, 1, n - 1, 1).getValues().map(function (r) { return String(r[0]); }) : [];
  var ix = kljucevi.indexOf(String(t.kljuc));
  var range = ix >= 0 ? sh.getRange(ix + 2, 1, 1, red.length) : sh.getRange(n + 1, 1, 1, red.length);
  try {
    range.setValues([red]);
  } catch (e) {
    red[13] = info.folderUrl || '';            // ako lokalna postavka tablice ne prihvaća „;” u formuli
    range.setValues([red]);
  }
  range.offset(0, 1, 1, 1).setNumberFormat('dd.mm.yyyy');
  range.offset(0, 14, 1, 1).setNumberFormat('dd.mm.yyyy hh:mm');
}

// ─── POMOĆNE: DATUMI ────────────────────────────────────────────────────────
function parseYmd_(s) {
  var p = String(s).split('-');
  return new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
}
function pad2_(n) { return (n < 10 ? '0' : '') + n; }
function fmtVrijeme_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, TZ, 'HH:mm');
  if (!v) return '';
  var m = String(v).match(/(\d{1,2})[:.](\d{2})/);
  return m ? pad2_(parseInt(m[1], 10)) + ':' + m[2] : String(v);
}

// Jednokratno postavljanje: funkcija  postavi  u datoteci ZZ_Postavljanje.gs
