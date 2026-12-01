/**
 * ZLATNI PULS – KOMUNIKACIJA I VIDLJIVOST
 * Elementi vidljivosti prema prijavnom obrascu (aktivnost „Komunikacija i vidljivost”)
 * + kategorije koje je odabrala koordinatorica (društvene mreže, web, plakati i letci, mediji).
 *
 * Spremanje: Drive „Zajedno za bolje sutra – provedba / 2. Vidljivost / <mapa kategorije>”,
 * naziv datoteka: YYYY-MM-DD_<Kanal>_<Organizacija>_<Naslov>_01.jpg …
 * Evidencija: list „Vidljivost” u tablici Zajedno za bolje sutra – baza.
 */

var ZP_VID_MAPA = '2. Vidljivost';
var ZP_VID_LIST = 'Vidljivost';
var ZP_VID_ZAGLAVLJE = ['ID', 'Datum', 'Kategorija', 'Kanal', 'Organizacija / mjesto objave', 'Naslov', 'Opis',
  'Poveznica', 'Broj komada', 'Datoteke', 'Mapa', 'Upisano', 'Napomena', 'Doseg', 'Dokazi'];

/** cilj = godišnji cilj iz prijavnog obrasca (0 = bez brojčanog cilja). */
var ZP_VID_KATEGORIJE = [
  { id: 'drustvene', naziv: 'Društvene mreže (objava)', mapa: 'Mrežne_Društvene_Stranice', kanali: ['FB', 'IG', 'TikTok', 'X', 'WhatsApp'], cilj: 0,
    opis: 'Objave o projektu na Facebooku, Instagramu, TikToku, X-u (MUH i Dom Dubrava).' },
  { id: 'video', naziv: 'Promotivni video (web i društvene mreže)', mapa: 'Promotivni video', kanali: ['FB', 'IG', 'TikTok', 'X', 'YouTube', 'Web'], cilj: 12,
    opis: 'Prijavni obrazac: najmanje 12 promotivnih videa godišnje na webu i društvenim mrežama.' },
  { id: 'web_esf', naziv: 'Web – objava o potpori ESF+', mapa: 'web', kanali: ['Web'], cilj: 1,
    opis: 'Prijavni obrazac: 1 objava godišnje o potpori ESF+ na mrežnim stranicama prijavitelja i partnera.' },
  { id: 'web', naziv: 'Web stranica (ostale objave)', mapa: 'web', kanali: ['Web'], cilj: 0,
    opis: 'Vijesti i objave na www.muh.hr i stranicama Doma Dubrava.' },
  { id: 'plakati', naziv: 'Plakati (min. A2)', mapa: 'Plakati', kanali: ['Plakat'], cilj: 50, brojKomada: true,
    opis: 'Prijavni obrazac: najmanje 50 promotivnih plakata (min. A2) godišnje. Upišite broj postavljenih komada.' },
  { id: 'letci', naziv: 'Letci', mapa: 'Letci', kanali: ['Letak'], cilj: 5000, brojKomada: true,
    opis: 'Prijavni obrazac: najmanje 5000 promotivnih letaka godišnje – upišite broj komada i gdje su podijeljeni.' },
  { id: 'vanjsko', naziv: 'Vanjsko oglašavanje (jumbo plakat / city light)', mapa: 'Vanjsko oglašavanje', kanali: ['Jumbo plakat', 'City light'], cilj: 3,
    opis: 'Prijavni obrazac: najmanje 3 vizualno različita oglasa godišnje.' },
  { id: 'mediji', naziv: 'Mediji – PR članci i portali', mapa: 'Objave na portalima', kanali: ['Portal', 'Radio', 'TV'], cilj: 8,
    opis: 'Prijavni obrazac: najmanje 8 PR članaka godišnje na internetskim portalima.' },
  { id: 'tisak', naziv: 'Objave u tisku (min. pola stranice)', mapa: 'Objave u tisku', kanali: ['Novine', 'Hrvatski umirovljenički list'], cilj: 2,
    opis: 'Prijavni obrazac: najmanje 2 objave godišnje u tisku, najmanje pola stranice teksta.' },
  { id: 'rollup', naziv: 'Roll-up banner', mapa: 'Roll-up banner', kanali: ['Roll-up'], cilj: 1,
    opis: 'Prijavni obrazac: nabava roll-up bannera – fotografija bannera na aktivnosti/događanju.' },
  { id: 'dogadjanja', naziv: 'Događanja i predstavljanja projekta', mapa: 'Događanja', kanali: ['Događanje'], cilj: 0,
    opis: 'Predstavljanja, konferencije, završno događanje.' },
  { id: 'sastanak', naziv: 'Sastanak koordinacije (komunikacija)', mapa: 'Sastanci koordinacije', kanali: ['Sastanak'], cilj: 0,
    opis: 'Koordinacija komunikacijskih aktivnosti MUH-a i Doma Dubrava (zapisnik, potpisna lista).' }
];

function zpVidKategorije_() { return ZP_VID_KATEGORIJE; }

function zpVidKat_(id) {
  for (var i = 0; i < ZP_VID_KATEGORIJE.length; i++) if (ZP_VID_KATEGORIJE[i].id === id) return ZP_VID_KATEGORIJE[i];
  throw new Error('Nepoznata kategorija vidljivosti: ' + id);
}

function zpVidList_() {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sh = ss.getSheetByName(ZP_VID_LIST);
  if (!sh) {
    sh = ss.insertSheet(ZP_VID_LIST);
    sh.getRange(1, 1, 1, ZP_VID_ZAGLAVLJE.length).setValues([ZP_VID_ZAGLAVLJE])
      .setFontWeight('bold').setBackground('#5B2A1A').setFontColor('#ffffff');
    sh.setFrozenRows(1);
    sh.setColumnWidth(6, 220); sh.setColumnWidth(7, 320);
  } else if (sh.getLastColumn() < ZP_VID_ZAGLAVLJE.length) {
    sh.getRange(1, 1, 1, ZP_VID_ZAGLAVLJE.length).setValues([ZP_VID_ZAGLAVLJE])
      .setFontWeight('bold').setBackground('#5B2A1A').setFontColor('#ffffff');
  }
  return sh;
}

/**
 * Upis elementa vidljivosti. z = { cid, kategorija, datum:'YYYY-MM-DD', kanal, organizacija, naslov, opis, poveznica, brojKomada, napomena }
 * → { id, folderId, folderUrl, prefiks }  (datoteke klijent zatim predaje s nazivom prefiks_01.jpg …)
 * Ponovni poziv s istim cid vraća isti zapis (offline red bez duplikata).
 */
function zpVidSpremi_(z) {
  z = z || {};
  var kat = zpVidKat_(z.kategorija);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = zpVidList_();
    var id = 'V-' + String(z.cid || Utilities.getUuid()).replace(/[^A-Za-z0-9]/g, '').slice(0, 12);
    var n = sh.getLastRow();
    if (n > 1) {
      var ids = sh.getRange(2, 1, n - 1, 1).getValues();
      for (var i = 0; i < ids.length; i++) {
        if (String(ids[i][0]) === id) {
          var rv = sh.getRange(i + 2, 1, 1, ZP_VID_ZAGLAVLJE.length).getValues()[0];
          var fUrl = String(rv[10]).match(/https:\/\/[^"]+/);
          var fid = fUrl ? (fUrl[0].match(/folders\/([^/?"]+)/) || [])[1] : '';
          return { id: id, folderId: fid, folderUrl: fUrl ? fUrl[0] : '', prefiks: zpVidPrefiks_(z) };
        }
      }
    }
    var root = korijen_();
    var folder = podmapa_(podmapa_(root, ZP_VID_MAPA), kat.mapa);
    var prefiks = zpVidPrefiks_(z);
    var red = [id, z.datum ? parseYmd_(z.datum) : new Date(), kat.naziv, z.kanal || '', z.organizacija || '', z.naslov || '',
      z.opis || '', z.poveznica || '', z.brojKomada ? Number(z.brojKomada) : '', 0, folder.getUrl(), new Date(), z.napomena || '',
      z.doseg ? Number(z.doseg) : '', z.dokazi || ''];
    sh.getRange(n + 1, 1, 1, red.length).setValues([red]);
    sh.getRange(n + 1, 2).setNumberFormat('dd.mm.yyyy');
    sh.getRange(n + 1, 12).setNumberFormat('dd.mm.yyyy hh:mm');
    if (z.opis || z.poveznica) zpVidZapisPdf_(folder, prefiks, kat, z);
    return { id: id, folderId: folder.getId(), folderUrl: folder.getUrl(), prefiks: prefiks };
  } finally {
    lock.releaseLock();
  }
}

/** Naziv po dogovorenom pravilu: 2026-06-04_FB_Crveni_križ_Dugo_Selo_Poziv_na_prijavu */
function zpVidPrefiks_(z) {
  var dijelovi = [z.datum || Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'), zpDioNaziva_(z.kanal || 'Ostalo')];
  if (z.organizacija) dijelovi.push(zpDioNaziva_(z.organizacija));
  dijelovi.push(zpDioNaziva_(z.naslov || 'Vidljivost'));
  return dijelovi.join('_').slice(0, 140);
}

/** Kratki PDF zapis uz element vidljivosti (gdje je objavljeno, poveznica, opis). */
function zpVidZapisPdf_(folder, prefiks, kat, z) {
  var naziv = prefiks + '_zapis.pdf';
  if (folder.getFilesByName(naziv).hasNext()) return;
  var red = function (a, b) {
    return '<tr><td style="border:1px solid #999;padding:5px 7px;width:32%;background:#f1efe8;font-weight:bold;">' + zpEsc_(a) +
      '</td><td style="border:1px solid #999;padding:5px 7px;">' + zpEsc_(b) + '</td></tr>';
  };
  var d = z.datum ? parseYmd_(z.datum) : new Date();
  var h = ['<html><head><meta charset="utf-8"></head><body style="font-family:Arial,sans-serif;font-size:11pt;">', zpZaglavljeHtml_(),
    '<div style="font-size:15pt;font-weight:bold;text-align:center;margin:14px 0 10px;color:#0f2f6b;">EVIDENCIJA ELEMENTA VIDLJIVOSTI</div>',
    '<table style="width:100%;border-collapse:collapse;font-size:10.5pt;">',
    red('Aktivnost', 'Komunikacija i vidljivost'), red('Vrsta', kat.naziv),
    red('Datum objave / postavljanja', d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear() + '.'),
    red('Kanal', z.kanal || ''), red('Organizacija / mjesto', z.organizacija || ''), red('Naslov', z.naslov || '')];
  if (z.brojKomada) h.push(red('Broj komada', String(z.brojKomada)));
  if (z.poveznica) h.push(red('Poveznica', z.poveznica));
  if (z.doseg) h.push(red('Doseg (pregledi / osobe)', String(z.doseg)));
  h.push('</table>');
  if (z.opis) h.push('<div style="font-weight:bold;margin:14px 0 6px;">Opis</div><div style="border:1px solid #999;padding:10px 12px;white-space:pre-wrap;">' +
    zpEsc_(z.opis).replace(/\n/g, '<br>') + '</div>');
  h.push(zpPodnozjeHtml_(), '</body></html>');
  folder.createFile(Utilities.newBlob(h.join(''), 'text/html', 'z.html').getAs('application/pdf').setName(naziv));
}

/** Nakon predaje datoteka: upiše broj datoteka s tim prefiksom u evidenciju. */
function zpVidDovrsi_(id, folderId, prefiks) {
  var folder = DriveApp.getFolderById(folderId);
  var it = folder.getFiles(), n = 0;
  while (it.hasNext()) { var f = it.next(); if (f.getName().indexOf(prefiks) === 0 && !/_zapis\.pdf$/.test(f.getName())) n++; }
  var sh = zpVidList_();
  var last = sh.getLastRow();
  if (last > 1) {
    var ids = sh.getRange(2, 1, last - 1, 1).getValues();
    for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === id) { sh.getRange(i + 2, 10).setValue(n); break; }
  }
  return { datoteka: n };
}

/** Brojčano stanje po kategorijama za godinu (plakati/letci: zbroj komada). */
function zpVidPregled_(godina) {
  godina = Number(godina) || new Date().getFullYear();
  var sh = zpVidList_();
  var n = sh.getLastRow();
  var po = {};
  ZP_VID_KATEGORIJE.forEach(function (k) { po[k.naziv] = { id: k.id, naziv: k.naziv, cilj: k.cilj, broj: 0, ukupno: 0, zadnje: [] }; });
  if (n > 1) {
    sh.getRange(2, 1, n - 1, ZP_VID_ZAGLAVLJE.length).getValues().forEach(function (r) {
      var p = po[r[2]];
      if (!p) return;
      var d = r[1] instanceof Date ? r[1] : null;
      var kom = Number(r[8]) || 1;
      var k = ZP_VID_KATEGORIJE.filter(function (x) { return x.naziv === r[2]; })[0];
      var vr = k && k.brojKomada ? kom : 1;
      p.ukupno += vr;
      if (d && d.getFullYear() === godina) p.broj += vr;
      p.zadnje.push({ datum: d ? Utilities.formatDate(d, TZ, 'yyyy-MM-dd') : '', kanal: r[3], organizacija: r[4], naslov: r[5], datoteka: r[9] });
    });
  }
  return ZP_VID_KATEGORIJE.map(function (k) {
    var p = po[k.naziv];
    p.zadnje = p.zadnje.sort(function (a, b) { return b.datum.localeCompare(a.datum); }).slice(0, 5);
    return p;
  });
}

/**
 * Popis datoteka spremljenih pod vrstom vidljivosti (Drive: 2. Vidljivost / <mapa vrste>) i zapisa iz lista „Vidljivost”.
 * godina = 0 ili prazno → sve godine. Mape se NE stvaraju (samo čitanje).
 * Ako više vrsta dijeli istu mapu (npr. „web”), prikazuju se samo datoteke čiji naziv počinje prefiksom zapisa te vrste.
 * → { kategorija, mapa, folderUrl, zapisi:[{datum,kanal,organizacija,naslov,brojKomada,poveznica}], datoteke:[{id,naziv,datum,url,velicina,mime}] }
 */
function zpVidDatoteke_(katId, godina) {
  var kat = zpVidKat_(katId);
  godina = Number(godina) || 0;
  var uGodini = function (d) { return !godina || (d && d.slice(0, 4) === String(godina)); };
  // zapisi iz evidencije
  var sh = zpVidList_(), n = sh.getLastRow(), zapisi = [], prefiksi = [];
  if (n > 1) {
    sh.getRange(2, 1, n - 1, ZP_VID_ZAGLAVLJE.length).getValues().forEach(function (r) {
      if (r[2] !== kat.naziv) return;
      var d = r[1] instanceof Date ? Utilities.formatDate(r[1], TZ, 'yyyy-MM-dd') : String(r[1] || '');
      var z = { datum: d, kanal: String(r[3] || ''), organizacija: String(r[4] || ''), naslov: String(r[5] || ''),
        brojKomada: r[8] === '' ? '' : Number(r[8]) || '', poveznica: String(r[7] || '') };
      prefiksi.push(zpVidPrefiks_(z));
      if (uGodini(d)) zapisi.push(z);
    });
  }
  zapisi.sort(function (a, b) { return b.datum.localeCompare(a.datum); });
  var out = { kategorija: kat.naziv, mapa: ZP_VID_MAPA + ' / ' + kat.mapa, folderUrl: '', zapisi: zapisi, datoteke: [] };
  var vid = korijen_().getFoldersByName(ZP_VID_MAPA);
  if (!vid.hasNext()) return out;
  var fit = vid.next().getFoldersByName(kat.mapa);
  if (!fit.hasNext()) return out;
  var folder = fit.next();
  out.folderUrl = folder.getUrl();
  var dijeljena = ZP_VID_KATEGORIJE.some(function (k) { return k.id !== kat.id && k.mapa === kat.mapa; });
  var it = folder.getFiles(), brojac = 0;
  while (it.hasNext() && brojac < 1000) {
    var f = it.next(), ime = f.getName();
    if (dijeljena && !prefiksi.some(function (p) { return ime.indexOf(p) === 0; })) continue;
    var md = ime.match(/^(\d{4}-\d{2}-\d{2})/);
    var datum = md ? md[1] : Utilities.formatDate(f.getDateCreated(), TZ, 'yyyy-MM-dd');
    if (!uGodini(datum)) continue;
    brojac++;
    out.datoteke.push({ id: f.getId(), naziv: ime, datum: datum, url: f.getUrl(), velicina: f.getSize(), mime: f.getMimeType() });
  }
  out.datoteke.sort(function (a, b) { return b.datum.localeCompare(a.datum) || a.naziv.localeCompare(b.naziv); });
  return out;
}

/**
 * Svi zapisi iz evidencije „Vidljivost” za pregled obveza (mjerljivi ishod 5, dokazi, partneri, kvartalni sastanci).
 * → [{ id, datum:'YYYY-MM-DD', kat, kanal, organizacija, naslov, poveznica, brojKomada, datoteka, doseg, dokazi }]
 */
function zpKvZapisi_() {
  var sh = zpVidList_(), n = sh.getLastRow(), out = [];
  if (n < 2) return out;
  var poNazivu = {};
  ZP_VID_KATEGORIJE.forEach(function (k) { poNazivu[k.naziv] = k.id; });
  sh.getRange(2, 1, n - 1, ZP_VID_ZAGLAVLJE.length).getValues().forEach(function (r) {
    if (!r[0]) return;
    var d = r[1] instanceof Date ? Utilities.formatDate(r[1], TZ, 'yyyy-MM-dd') : String(r[1] || '');
    out.push({ id: String(r[0]), datum: d, kat: poNazivu[r[2]] || '', kanal: String(r[3] || ''), organizacija: String(r[4] || ''),
      naslov: String(r[5] || ''), poveznica: String(r[7] || ''), brojKomada: Number(r[8]) || 0, datoteka: Number(r[9]) || 0,
      doseg: Number(r[13]) || 0, dokazi: String(r[14] || '') });
  });
  return out;
}
