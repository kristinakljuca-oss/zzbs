/**
 * ZAJEDNO ZA BOLJE SUTRA – PRIJAVE NA AKTIVNOSTI (iz mobilne aplikacije; logika iz Zlatnog pulsa)
 * Radi nad istom tablicom kao aplikacija za prijavu (listovi Korisnici, Termini, Prijave, Postavke).
 *
 *  - S potpisne liste: osobe s liste upisuju se kao prijave na taj termin; datum prijave = datum termina,
 *    vrijeme = vrijeme termina + 1–3 min razmaka po osobi (redoslijed kao na listi).
 *  - Na kraju mjeseca: jedan PDF s mjesečnim prijavnicama (po osobi) za potpis.
 *  - Potpisne liste predane kroz aplikaciju bilježe se u list „Potpisne_obrada”
 *    (za tjedni Claude zadatak koji ih čita i upisuje osobe).
 */

var ZP_POTPISNE_LIST = 'Potpisne_obrada';
var ZP_POTPISNE_ZAG = ['Ključ termina', 'Datum', 'Vrijeme', 'Šifra', 'Aktivnost', 'Lokacija', 'Datoteka', 'Poveznica', 'Predano', 'Obrađeno', 'Upisano osoba'];
var ZP_DANI = ['nedjelja', 'ponedjeljak', 'utorak', 'srijeda', 'četvrtak', 'petak', 'subota'];

// ─── čitanje / pisanje listova ───
function zpSs_() { return SpreadsheetApp.openById(SPREADSHEET_ID); }

function zpCitaj_(naziv) {
  var sh = zpSs_().getSheetByName(naziv);
  if (!sh) throw new Error('Nema lista „' + naziv + '”.');
  var n = sh.getLastRow(), m = sh.getLastColumn();
  if (n < 1) return { zag: [], redovi: [], sh: sh };
  var rng = sh.getRange(1, 1, n, m), v = rng.getValues(), p = rng.getDisplayValues();
  var zag = v[0].map(function (h) { return String(h).trim(); });
  var redovi = [];
  for (var i = 1; i < v.length; i++) {
    if (v[i].every(function (c) { return c === '' || c === null; })) continue;
    var o = { _red: i + 1 };
    for (var j = 0; j < zag.length; j++) if (zag[j]) { o[zag[j]] = v[i][j]; o[zag[j] + '#t'] = p[i][j]; }
    redovi.push(o);
  }
  return { zag: zag, redovi: redovi, sh: sh };
}

function zpDodajRetke_(naziv, objekti) {
  if (!objekti.length) return;
  var sh = zpSs_().getSheetByName(naziv);
  var zag = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(function (h) { return String(h).trim(); });
  var start = sh.getLastRow() + 1;
  zag.forEach(function (h, j) {
    var st = sh.getRange(start, j + 1, objekti.length, 1);
    if (h === 'OIB' || h === 'Telefon' || h === 'Vrijeme prijave') st.setNumberFormat('@');
    if (['Datum rođenja', 'Datum prijave', 'Datum termina'].indexOf(h) >= 0) st.setNumberFormat('dd.MM.yyyy');
  });
  sh.getRange(start, 1, objekti.length, zag.length).setValues(objekti.map(function (o) {
    return zag.map(function (h) { return o[h] === undefined ? '' : o[h]; });
  }));
}

function zpPostavke_() {
  var p = {};
  try { zpCitaj_('Postavke').redovi.forEach(function (r) { if (r['Ključ']) p[String(r['Ključ']).trim()] = String(r['Vrijednost'] || '').trim(); }); } catch (e) {}
  return p;
}

function zpPodne_(ymd) { var d = parseYmd_(ymd); d.setHours(12); return d; }
function zpYmd_(v) { return v instanceof Date ? Utilities.formatDate(v, TZ, 'yyyy-MM-dd') : ''; }
function zpGod_(v, t) {
  if (v instanceof Date) return v.getFullYear();
  var m = String(t || v || '').match(/(19|20)\d{2}/);
  return m ? Number(m[0]) : '';
}

// ─── KORISNICI (za pretragu u aplikaciji, i offline) ───
function zpKorisniciPopis_() {
  return zpCitaj_('Korisnici').redovi.filter(function (r) {
    return r['ID'] && String(r['Status'] || '').trim().toUpperCase() !== 'NEAKTIVAN';
  }).map(function (r) {
    return { id: String(r['ID']), ime: String(r['Ime'] || '').trim(), prezime: String(r['Prezime'] || '').trim(),
      god: zpGod_(r['Datum rođenja'], r['Datum rođenja#t']), naselje: String(r['Naselje'] || '').trim(), tel: String(r['Telefon'] || '').trim(),
      bezOsobne: /^NEMA/i.test(String(r['Osobna iskaznica (foto)'] || '').trim()) };
  }).sort(function (a, b) { return (a.prezime + ' ' + a.ime).localeCompare(b.prezime + ' ' + b.ime, 'hr'); });
}

// ─── PRIJAVE MJESECA ───
/** ym = 'YYYY-MM' → { termini:[ {…termin, prijave:[{idKorisnika, ime, prezime, vrijeme, nacin}]} ] } */
function zpPrijaveMjeseca_(ym) {
  var p = String(ym).split('-'), g = Number(p[0]), m = Number(p[1]);
  var od = ym + '-01', zadnji = new Date(g, m, 0).getDate();
  var termini = apiTermini(od, ym + '-' + pad2_(zadnji));
  var po = {};
  zpCitaj_('Prijave').redovi.forEach(function (r) {
    var id = String(r['ID termina'] || '').trim();
    if (!id) return;
    (po[id] = po[id] || []).push({
      idPrijave: String(r['ID prijave'] || ''), idKorisnika: String(r['ID korisnika'] || ''),
      ime: String(r['Ime'] || ''), prezime: String(r['Prezime'] || ''),
      datum: zpYmd_(r['Datum prijave']), vrijeme: String(r['Vrijeme prijave#t'] || ''),
      nacin: /potpisne liste/i.test(String(r['Napomena'] || '')) ? 'potpisna' : (r['PDF prijavnica'] ? 'aplikacija' : /bez potpisa|ručno/i.test(String(r['Napomena'] || '')) ? 'bezpotpisa' : 'ostalo'),
      potpisano: !!r['PDF prijavnica']
    });
  });
  termini.forEach(function (t) {
    var vid = {};
    t.prijave = (po[t.kljuc] || []).filter(function (x) { if (vid[x.idKorisnika]) return false; vid[x.idKorisnika] = 1; return true; })
      .sort(function (a, b) { return (a.datum + a.vrijeme).localeCompare(b.datum + b.vrijeme); });
  });
  return { termini: termini };
}

// ─── DODAVANJE PRIJAVA ───
/**
 * p = { termin: t, korisnici: ['ID', …] (redoslijed kao na listi), novi: [{ime, prezime, god}], nacin: 'potpisna'|'rucno', cid }
 * → { dodano, preskoceno, novihKorisnika }
 */
function zpDodajPrijave_(p) {
  p = p || {};
  var t = p.termin;
  if (!t || !t.kljuc) throw new Error('Nije odabran termin.');
  var cache = CacheService.getScriptCache();
  if (p.cid) { var b = cache.get('dp_' + p.cid); if (b) return JSON.parse(b); }
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) throw new Error('Sustav je zauzet, pokušajte ponovno.');
  var rez;
  try {
    var kor = zpCitaj_('Korisnici');
    var poId = {};
    kor.redovi.forEach(function (r) { poId[String(r['ID'])] = r; });
    var ids = (p.korisnici || []).map(String);

    // novi korisnici (nisu u bazi) – upis u Korisnici s ID-om M-001 …
    var novihKorisnika = 0;
    (p.novi || []).forEach(function (n) {
      var ime = String(n.ime || '').trim(), prez = String(n.prezime || '').trim();
      if (!ime || !prez) return;
      var isti = kor.redovi.filter(function (r) {
        return zpNorm_(r['Ime']) === zpNorm_(ime) && zpNorm_(r['Prezime']) === zpNorm_(prez);
      })[0];
      if (isti) { ids.push(String(isti['ID'])); return; }
      var id = zpNoviIdKorisnika_(kor.redovi);
      var red = { 'ID': id, 'Ime': ime, 'Prezime': prez, 'Datum rođenja': n.god ? String(n.god) : '', 'Naselje': n.naselje || '',
        'Izvor': 'Potpisna lista (mobilna aplikacija)', 'Status': 'AKTIVAN', 'Napomena': 'Upisano s potpisne liste ' + t.datum,
        'Osobna iskaznica (foto)': 'NEMA – donijeti osobnu' };
      zpDodajRetke_('Korisnici', [red]);
      red._red = 0; kor.redovi.push(red); poId[id] = red; ids.push(id); novihKorisnika++;
    });

    var postojeci = {}, zadnjeVrijeme = '';
    zpCitaj_('Prijave').redovi.forEach(function (r) {
      if (String(r['ID termina'] || '') !== String(t.kljuc)) return;
      postojeci[String(r['ID korisnika'])] = true;
      if (/^Upisano s potpisne liste/i.test(String(r['Napomena'] || '')) && String(r['Vrijeme prijave#t']) > zadnjeVrijeme) zadnjeVrijeme = String(r['Vrijeme prijave#t']);
    });

    var potpisna = p.nacin !== 'rucno';
    var sada = new Date();
    var pocetak = zpMinute_(zadnjeVrijeme || t.pocetak || '08:00');
    var sek = zadnjeVrijeme ? pocetak * 60 + Number((zadnjeVrijeme.split(':')[2]) || 0) : pocetak * 60;
    var noviRedovi = [], preskoceno = 0, vidjeno = {};
    var vrijemeTermina = (t.pocetak || '') + (t.zavrsetak && t.zavrsetak !== t.pocetak ? '–' + t.zavrsetak : '');
    ids.forEach(function (idK) {
      if (vidjeno[idK] || postojeci[idK]) { preskoceno++; return; }
      vidjeno[idK] = true;
      var r = poId[idK];
      if (!r) { preskoceno++; return; }
      var datumPr, vrijemePr;
      if (potpisna) {
        sek += 60 + Math.floor(Math.random() * 121);          // 1–3 minute razmaka
        var hh = Math.floor(sek / 3600) % 24, mm = Math.floor(sek / 60) % 60, ss = sek % 60;
        datumPr = zpPodne_(t.datum);
        vrijemePr = pad2_(hh) + ':' + pad2_(mm) + ':' + pad2_(ss);
      } else {
        datumPr = zpPodne_(p.datumPrijave || Utilities.formatDate(sada, TZ, 'yyyy-MM-dd'));
        vrijemePr = p.vrijemePrijave ? (String(p.vrijemePrijave).length === 5 ? p.vrijemePrijave + ':00' : String(p.vrijemePrijave)) : Utilities.formatDate(sada, TZ, 'HH:mm:ss');
      }
      var o = {
        'ID prijave': 'PL-' + t.kljuc + '-' + idK, 'Datum prijave': datumPr, 'Vrijeme prijave': vrijemePr,
        'ID korisnika': idK, 'Ime': r['Ime'], 'Prezime': r['Prezime'], 'Datum rođenja': r['Datum rođenja'],
        'OIB': String(r['OIB'] || ''), 'Telefon': String(r['Telefon'] || ''),
        'ID termina': t.kljuc, 'Šifra': t.sifra, 'Aktivnost': t.aktivnost, 'Datum termina': zpPodne_(t.datum),
        'Vrijeme termina': vrijemeTermina, 'Lokacija': t.lokacija, 'Mjesto održavanja': t.mjesto || '',
        'Privola': 'na ispisanoj prijavnici', 'Uređaj': 'Mobilna aplikacija (koordinatorica)',
        'Napomena': potpisna ? 'Upisano s potpisne liste' : 'Upisano ručno (mobilna aplikacija)'
      };
      if (potpisna) o['Dolazak'] = 'DA';
      noviRedovi.push(o);
    });
    zpDodajRetke_('Prijave', noviRedovi);
    rez = { dodano: noviRedovi.length, preskoceno: preskoceno, novihKorisnika: novihKorisnika };
    if (p.cid) cache.put('dp_' + p.cid, JSON.stringify(rez), 21600);
  } finally {
    lock.releaseLock();
  }
  return rez;
}

/** Uklanja prijavu koju je upisala mobilna aplikacija (ID počinje s PL-). Ostale prijave ne dira. */
function zpUkloniPrijavu_(idTermina, idKorisnika) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var d = zpCitaj_('Prijave');
    var id = 'PL-' + idTermina + '-' + idKorisnika;
    var r = d.redovi.filter(function (x) { return String(x['ID prijave']) === id; })[0] ||
      d.redovi.filter(function (x) { return /^PR-/.test(String(x['ID prijave'])) && String(x['ID termina']) === String(idTermina) && String(x['ID korisnika']) === String(idKorisnika); })[0];
    if (!r) throw new Error('Ova prijava nije upisana kroz mobilnu aplikaciju pa se ovdje ne može ukloniti.');
    d.sh.deleteRow(r._red);
    return true;
  } finally {
    lock.releaseLock();
  }
}

function zpMinute_(hhmm) { var m = String(hhmm || '').match(/(\d{1,2}):(\d{2})/); return m ? Number(m[1]) * 60 + Number(m[2]) : 480; }
function zpNorm_(s) {
  return String(s || '').toLowerCase().trim().replace(/[čć]/g, 'c').replace(/đ/g, 'd').replace(/š/g, 's').replace(/ž/g, 'z').replace(/\s+/g, ' ');
}
function zpNoviIdKorisnika_(redovi) {
  var max = 0;
  redovi.forEach(function (r) { var m = String(r['ID'] || '').match(/^M-(\d+)$/); if (m) max = Math.max(max, Number(m[1])); });
  return 'M-' + ('00' + (max + 1)).slice(-3);
}

// ─── POTPISNE LISTE ZA OBRADU ───
function zpPotpisneList_() {
  var ss = zpSs_(), sh = ss.getSheetByName(ZP_POTPISNE_LIST);
  if (!sh) {
    sh = ss.insertSheet(ZP_POTPISNE_LIST);
    sh.getRange(1, 1, 1, ZP_POTPISNE_ZAG.length).setValues([ZP_POTPISNE_ZAG]).setFontWeight('bold').setBackground('#5B2A1A').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
  return sh;
}

/** Aplikacija poziva nakon predaje potpisne liste. */
function zpPotpisnaZabiljezi_(t, fileId, naziv) {
  var sh = zpPotpisneList_();
  var n = sh.getLastRow();
  if (n > 1 && sh.getRange(2, 7, n - 1, 1).getValues().some(function (r) { return String(r[0]) === naziv; })) return true;
  var url = '';
  try { url = DriveApp.getFileById(fileId).getUrl(); } catch (e) {}
  sh.appendRow([t.kljuc, parseYmd_(t.datum), t.pocetak || '', t.sifra || '', t.aktivnost || '', t.lokacija || '', naziv, url, new Date(), '', '']);
  return true;
}

function zpPotpisneZaObradu_() {
  var sh = zpPotpisneList_(), n = sh.getLastRow();
  if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, ZP_POTPISNE_ZAG.length).getValues().filter(function (r) { return !r[9]; }).map(function (r) {
    return { kljuc: String(r[0]), datum: zpYmd_(r[1]), vrijeme: String(r[2]), sifra: r[3], aktivnost: r[4], lokacija: r[5], naziv: r[6], url: r[7] };
  });
}

function zpOznaciObradjeno_(naziv, broj) {
  var sh = zpPotpisneList_(), n = sh.getLastRow();
  if (n < 2) return false;
  var v = sh.getRange(2, 7, n - 1, 1).getValues();
  for (var i = 0; i < v.length; i++) if (String(v[i][0]) === naziv) {
    sh.getRange(i + 2, 10, 1, 2).setValues([['DA ' + Utilities.formatDate(new Date(), TZ, 'd.M.yyyy.'), broj || 0]]);
    return true;
  }
  return false;
}

// ─── MJESEČNE PRIJAVNICE ZA ISPIS I POTPIS ───
/**
 * ym = 'YYYY-MM'; opcije = { lokacija: '' (sve), samoNepotpisane: true }
 * Za svaku osobu s prijavama na termine u tom mjesecu jedna stranica „MJESEČNA PRIJAVNICA” bez potpisa.
 * → { url, naziv, osoba }
 */
function zpIspisPrijavnica_(ym, opcije) {
  opcije = opcije || {};
  var samoNep = opcije.samoNepotpisane !== false;
  var p = String(ym).split('-'), g = Number(p[0]), m = Number(p[1]);
  var kor = {};
  zpCitaj_('Korisnici').redovi.forEach(function (r) { kor[String(r['ID'])] = r; });
  var po = {};
  zpCitaj_('Prijave').redovi.forEach(function (r) {
    var dt = r['Datum termina'];
    if (!(dt instanceof Date) || dt.getFullYear() !== g || dt.getMonth() + 1 !== m) return;
    if (opcije.lokacija && String(r['Lokacija']) !== opcije.lokacija) return;
    var idK = String(r['ID korisnika'] || '');
    if (!idK) return;
    (po[idK] = po[idK] || []).push(r);
  });
  var osobe = Object.keys(po).filter(function (idK) {
    return !samoNep || po[idK].some(function (r) { return !r['PDF prijavnica']; });
  }).sort(function (a, b) {
    var ra = kor[a] || po[a][0], rb = kor[b] || po[b][0];
    return (String(ra['Prezime']) + ' ' + ra['Ime']).localeCompare(String(rb['Prezime']) + ' ' + rb['Ime'], 'hr');
  });
  if (!osobe.length) throw new Error('Za taj mjesec nema prijava za ispis.');

  var s = zpPostavke_();
  var stranice = osobe.map(function (idK, i) {
    var redovi = po[idK].filter(function (r) { return !samoNep || !r['PDF prijavnica']; });
    var vid = {};
    redovi = redovi.filter(function (r) { var k = String(r['ID termina']) + r['Aktivnost']; if (vid[k]) return false; vid[k] = 1; return true; })
      .sort(function (a, b) { return (zpYmd_(a['Datum termina']) + a['Vrijeme termina#t']).localeCompare(zpYmd_(b['Datum termina']) + b['Vrijeme termina#t']); });
    var prva = redovi.slice().sort(function (a, b) {
      return (zpYmd_(a['Datum prijave']) + a['Vrijeme prijave#t']).localeCompare(zpYmd_(b['Datum prijave']) + b['Vrijeme prijave#t']);
    })[0];
    return zpPrijavnicaStranica_(kor[idK] || redovi[0], redovi, prva, s, g, m, i > 0);
  });
  var html = '<html><head><meta charset="utf-8"></head><body style="font-family:Arial,sans-serif;font-size:10.5pt;">' + stranice.join('') + '</body></html>';
  var naziv = 'Prijavnice_za_potpis_' + ym + (opcije.lokacija ? '_' + zpDioNaziva_(opcije.lokacija) : '');
  var mapa = zpMapaPrijavnica_(g, m, s);
  var n = 1;
  while (mapa.getFilesByName(naziv + (n > 1 ? '_' + n : '') + '.pdf').hasNext()) n++;
  naziv += (n > 1 ? '_' + n : '') + '.pdf';
  var f = mapa.createFile(Utilities.newBlob(html, 'text/html', 'p.html').getAs('application/pdf').setName(naziv));
  return { url: f.getUrl(), naziv: naziv, osoba: osobe.length, id: f.getId() };
}

function zpMapaPrijavnica_(g, m, s) {
  var glavna = null;
  try { glavna = DriveApp.getFolderById(s.MAPA_PRIJAVNICE_ID); } catch (e) {}
  if (!glavna) glavna = podmapa_(korijen_(), '3. Prijavnice za potpis');
  return podmapa_(glavna, g + '-' + pad2_(m) + ' ' + MJESECI[m - 1]);
}

function zpPrijavnicaStranica_(r, stavke, prva, s, g, m, prijelom) {
  var RUB = 'border:1px solid #000;padding:4px 6px;vertical-align:top;';
  var TAB = 'width:100%;border-collapse:collapse;font-family:Arial,sans-serif;font-size:10pt;';
  var OZN = RUB + 'width:38%;font-weight:bold;background:#eeeeee;';
  var NAS = 'font-size:10.5pt;font-weight:bold;margin:10px 0 3px 0;';
  var red = function (a, b) { return '<tr><td style="' + OZN + '">' + zpEsc_(a) + '</td><td style="' + RUB + '">' + zpEsc_(b) + '</td></tr>'; };
  var dob = r['Datum rođenja'] instanceof Date ? Utilities.formatDate(r['Datum rođenja'], TZ, 'dd.MM.yyyy') + '.' : String(r['Datum rođenja#t'] || r['Datum rođenja'] || '');
  var adresa = [String(r['Adresa'] || '').trim(), String(r['Naselje'] || '').trim()].filter(String).join(', ');
  var ispunjeno = '';
  if (prva && prva['Datum prijave'] instanceof Date) {
    var dp = prva['Datum prijave'];
    ispunjeno = ZP_DANI[dp.getDay()] + ', ' + Utilities.formatDate(dp, TZ, 'd.M.yyyy.') + ' u ' + String(prva['Vrijeme prijave#t'] || '');
  }
  var h = [];
  h.push('<div style="' + (prijelom ? 'page-break-before:always;' : '') + '">');
  h.push('<table style="width:100%;border-collapse:collapse;margin-bottom:4px;"><tr><td><img src="' + zpMuhSrc_() + '" style="width:56px;height:56px;"></td><td style="text-align:right;"><img src="' + zpLogoSrc_() + '" style="width:110px;"></td></tr></table>');
  h.push('<div style="font-size:13pt;font-weight:bold;text-align:center;margin:0 0 8px 0;">MJESEČNA PRIJAVNICA NA PROJEKTNE AKTIVNOSTI</div>');
  h.push('<table style="' + TAB + '">' + red('Projekt', s.NAZIV_PROJEKTA || 'Zajedno za bolje sutra') + red('Kodni broj', s.KODNI_BROJ || 'SF.3.4.08.06.0096') +
    (s.PROVODITELJ ? red('Provoditelj', s.PROVODITELJ) : '') + red('Mjesec i godina', MJESECI[m - 1] + ' ' + g + '.') +
    red('Ciljna skupina', s.CILJNA_SKUPINA || 'starije osobe 55+ i umirovljenici') + '</table>');
  h.push('<div style="' + NAS + '">PODACI O KORISNIKU</div><table style="' + TAB + '">' +
    red('IME I PREZIME', (String(r['Ime'] || '') + ' ' + String(r['Prezime'] || '')).trim()) + red('DATUM ROĐENJA', dob) +
    red('OIB', String(r['OIB'] || '')) + red('ADRESA', adresa) + red('KONTAKT TELEFON', String(r['Telefon'] || '')) +
    red('DAN I VRIJEME ISPUNJAVANJA PRIJAVNICE', ispunjeno) + '</table>');
  h.push('<div style="' + NAS + '">PRIVOLA ZA OBRADU OSOBNIH PODATAKA</div><table style="' + TAB + '"><tr><td style="' + RUB + '">' +
    'Suglasan/na sam da se podaci iz ove prijavnice obrađuju isključivo radi organizacije, provedbe i evidencije aktivnosti projekta Zajedno za bolje sutra (Matica umirovljenika Hrvatske).' +
    '<br><br><b>☐ SUGLASAN/NA SAM</b></td></tr></table>');
  var ZAG = RUB + 'font-weight:bold;background:#eeeeee;';
  h.push('<div style="' + NAS + '">PRIJAVLJENE AKTIVNOSTI</div><table style="' + TAB + '"><tr>' +
    '<td style="' + ZAG + 'width:18%;">Datum</td><td style="' + ZAG + 'width:12%;">Vrijeme</td><td style="' + ZAG + 'width:10%;">Šifra</td>' +
    '<td style="' + ZAG + 'width:34%;">Aktivnost</td><td style="' + ZAG + 'width:26%;">Lokacija / mjesto</td></tr>');
  stavke.forEach(function (st) {
    var d = st['Datum termina'];
    h.push('<tr><td style="' + RUB + '">' + (d instanceof Date ? ZP_DANI[d.getDay()] + '<br>' + Utilities.formatDate(d, TZ, 'd.M.yyyy.') : '') + '</td>' +
      '<td style="' + RUB + '">' + zpEsc_(st['Vrijeme termina#t'] || st['Vrijeme termina']) + '</td>' +
      '<td style="' + RUB + '">' + zpEsc_(st['Šifra']) + '</td><td style="' + RUB + '">' + zpEsc_(st['Aktivnost']) + '</td>' +
      '<td style="' + RUB + '">' + zpEsc_(st['Lokacija']) + (st['Mjesto održavanja'] ? ', ' + zpEsc_(st['Mjesto održavanja']) : '') + '</td></tr>');
  });
  h.push('</table>');
  h.push('<div style="' + NAS + '">POTPIS</div><table style="' + TAB + '"><tr><td style="' + RUB + 'height:70px;"></td></tr></table>');
  h.push(zpPodnozjeHtml_());
  h.push('</div>');
  return h.join('');
}

// ─── PRIJAVA OSOBE NA AKTIVNOSTI (kao u aplikaciji „Prijave na aktivnosti”, bez potpisa) ───
/** Popis aktivnosti za opću prijavu (list „Aktivnosti”): [{sifra, aktivnost, lokacije:['Dugo Selo',…]}] */
function zpAktivnostiPrijave_() {
  var lok = ['MUH', 'Dubrava'];
  return zpCitaj_('Aktivnosti').redovi.filter(function (r) { return r['Šifra'] && r['Aktivnost']; }).map(function (r) {
    return { sifra: String(r['Šifra']).trim(), aktivnost: String(r['Aktivnost']).trim(),
      lokacije: lok.filter(function (l) { return String(r[l] || '').trim().toUpperCase() === 'DA'; }) };
  });
}

/**
 * p = { korisnik: 'ID' ili null, novi: {ime, prezime, god, naselje} ili null,
 *       datum: 'YYYY-MM-DD' (datum prijave), vrijeme: 'HH:MM', termini: [t…], opce: [{sifra, aktivnost, lokacija}], cid }
 * Svaki termin/aktivnost = jedan redak u „Prijave” (bez potpisa i bez PDF prijavnice – potpisuje se na mjesečnoj prijavnici).
 * → { dodano, preskoceno, idKorisnika, novi }
 */
function zpPrijaviOsobu_(p) {
  p = p || {};
  var cache = CacheService.getScriptCache();
  if (p.cid) { var b = cache.get('po_' + p.cid); if (b) return JSON.parse(b); }
  if (!p.datum) throw new Error('Nije odabran datum prijave.');
  if (!p.samoOsobna && !p.telefon && !(p.termini || []).length && !(p.opce || []).length) throw new Error('Nije odabrana nijedna aktivnost.');
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) throw new Error('Sustav je zauzet, pokušajte ponovno.');
  var rez;
  try {
    var kor = zpCitaj_('Korisnici'), r = null, novi = false;
    if (p.korisnik) r = kor.redovi.filter(function (x) { return String(x['ID']) === String(p.korisnik); })[0];
    if (!r && p.novi) {
      var ime = String(p.novi.ime || '').trim(), prez = String(p.novi.prezime || '').trim();
      if (!ime || !prez) throw new Error('Upišite ime i prezime.');
      r = kor.redovi.filter(function (x) { return zpNorm_(x['Ime']) === zpNorm_(ime) && zpNorm_(x['Prezime']) === zpNorm_(prez); })[0];
      if (!r) {
        var dr = String(p.novi.datumRodjenja || '').match(/^(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})/);
        r = { 'ID': zpNoviIdKorisnika_(kor.redovi), 'Ime': ime, 'Prezime': prez,
          'Datum rođenja': dr ? new Date(Number(dr[3]), Number(dr[2]) - 1, Number(dr[1]), 12) : (p.novi.god ? String(p.novi.god) : ''),
          'OIB': String(p.novi.oib || '').replace(/\D/g, ''), 'Spol': p.novi.spol === 'Z' ? 'Žensko' : p.novi.spol === 'M' ? 'Muško' : '',
          'Adresa': String(p.novi.adresa || '').trim(), 'Županija': 'Grad Zagreb',
          'Naselje': p.novi.naselje || '', 'Telefon': String(p.telefon || ''), 'Datum ulaska': zpPodne_(p.datum), 'Vrijeme zaprimanja': p.vrijeme || '',
          'Izvor': 'Prijava na aktivnosti (mobilna aplikacija)', 'Status': 'AKTIVAN', 'Napomena': 'Upisano pri prijavi ' + p.datum,
          'Osobna iskaznica (foto)': p.imaOsobnu ? '' : 'NEMA – donijeti osobnu' };
        zpDodajRetke_('Korisnici', [r]); novi = true;
      }
    }
    if (!r) throw new Error('Osoba nije pronađena u bazi.');
    var idK = String(r['ID']);
    var tel = String(p.telefon || '').trim();
    if (tel && !novi && String(r['Telefon'] || '').trim() !== tel) {
      var ixT = kor.zag.indexOf('Telefon');
      if (ixT >= 0) { kor.sh.getRange(r._red, ixT + 1).setNumberFormat('@').setValue(tel); r['Telefon'] = tel; }
    }
    var vrijeme = /^\d{1,2}:\d{2}/.test(p.vrijeme || '') ? (p.vrijeme.length === 5 ? p.vrijeme + ':00' : p.vrijeme) : Utilities.formatDate(new Date(), TZ, 'HH:mm:ss');
    var oznaka = p.datum.replace(/-/g, '') + '-' + vrijeme.replace(/:/g, '');
    var postojeci = {};
    zpCitaj_('Prijave').redovi.forEach(function (x) {
      if (String(x['ID korisnika']) !== idK) return;
      postojeci[String(x['ID termina'] || '') || ('OPCA|' + x['Šifra'] + '|' + x['Aktivnost'] + '|' + x['Lokacija'])] = true;
    });
    var osnova = {
      'Datum prijave': zpPodne_(p.datum), 'Vrijeme prijave': vrijeme, 'ID korisnika': idK, 'Ime': r['Ime'], 'Prezime': r['Prezime'],
      'Datum rođenja': r['Datum rođenja'], 'OIB': String(r['OIB'] || ''), 'Telefon': String(r['Telefon'] || ''),
      'Privola': 'na ispisanoj prijavnici', 'Uređaj': 'Mobilna aplikacija (koordinatorica)'
    };
    var redovi = [], preskoceno = 0;
    (p.termini || []).forEach(function (t, i) {
      if (postojeci[t.kljuc]) { preskoceno++; return; }
      postojeci[t.kljuc] = true;
      var o = {}; Object.keys(osnova).forEach(function (k) { o[k] = osnova[k]; });
      o['ID prijave'] = 'PR-' + oznaka + '-' + idK;
      o['ID termina'] = t.kljuc; o['Šifra'] = t.sifra; o['Aktivnost'] = t.aktivnost; o['Datum termina'] = zpPodne_(t.datum);
      o['Vrijeme termina'] = (t.pocetak || '') + (t.zavrsetak && t.zavrsetak !== t.pocetak ? '–' + t.zavrsetak : '');
      o['Lokacija'] = t.lokacija; o['Mjesto održavanja'] = t.mjesto || ''; o['QR lokacija'] = t.lokacija;
      o['Napomena'] = 'Prijava putem aplikacije Zajedno za bolje sutra (bez potpisa)';
      redovi.push(o);
    });
    (p.opce || []).forEach(function (a) {
      var k = 'OPCA|' + a.sifra + '|' + a.aktivnost + '|' + a.lokacija;
      if (postojeci[k]) { preskoceno++; return; }
      postojeci[k] = true;
      var o = {}; Object.keys(osnova).forEach(function (k) { o[k] = osnova[k]; });
      o['ID prijave'] = 'PR-' + oznaka + '-' + idK;
      o['Šifra'] = a.sifra; o['Aktivnost'] = a.aktivnost; o['Lokacija'] = a.lokacija; o['QR lokacija'] = a.lokacija;
      o['Napomena'] = 'Opća prijava – termin naknadno (aplikacija Zajedno za bolje sutra, bez potpisa)';
      redovi.push(o);
    });
    zpDodajRetke_('Prijave', redovi);
    rez = { dodano: redovi.length, preskoceno: preskoceno, idKorisnika: idK, novi: novi, telefon: !!tel };
    if (novi) { try { rez.obrasci = zpObrasci_(idK); } catch (e) { rez.obrasciGreska = e.message; } }
    if (p.cid) cache.put('po_' + p.cid, JSON.stringify(rez), 21600);
  } finally {
    lock.releaseLock();
  }
  return rez;
}

// ─── PREGLED (dashboard) I HODOGRAM ───
/** Sve što trebaju kartice „Pregled” i „Hodogram”: termini od početka projekta, korisnici, sudjelovanja, KV zapisi. */
function zpPregled_() {
  var pp = pocetakProjekta_();
  var termini = apiTermini(Utilities.formatDate(pp, TZ, 'yyyy-MM-dd'), Utilities.formatDate(new Date(pp.getFullYear(), pp.getMonth() + 36, pp.getDate()), TZ, 'yyyy-MM-dd')).map(function (t) {
    return { k: String(t.kljuc), d: t.datum, v: t.pocetak || '', s: t.sifra, a: t.kratko || t.aktivnost, l: t.lokacija, m: t.mjesto || '',
      st: t.stanje ? String(t.stanje.status || '') : '', pl: t.stanje ? Number(t.stanje.potpisne) || 0 : 0 };
  });
  var kor = zpCitaj_('Korisnici');
  var znsStupci = kor.zag.filter(function (h) { return /zns/i.test(h); });
  var upisStupac = kor.zag.filter(function (h) { return /datum (upisa|uklju|prijave)|upisan/i.test(h); })[0] || '';
  var korisnici = kor.redovi.filter(function (r) { return r['ID']; }).map(function (r) {
    return { id: String(r['ID']), ime: String(r['Ime'] || '').trim(), prezime: String(r['Prezime'] || '').trim(),
      naselje: String(r['Naselje'] || '').trim(), status: String(r['Status'] || '').trim(), god: zpGod_(r['Datum rođenja'], r['Datum rođenja#t']),
      upis: upisStupac ? zpYmd_(r[upisStupac]) || String(r[upisStupac + '#t'] || '') : '',
      zns: znsStupci.map(function (h) { return String(r[h + '#t'] || '').trim(); }).filter(Boolean).join(', ') };
  });
  var prijave = zpCitaj_('Prijave').redovi.filter(function (r) { return r['ID termina'] && r['ID korisnika']; }).map(function (r) {
    return [String(r['ID termina']).trim(), String(r['ID korisnika']).trim()];
  });
  var kv = [];
  try { kv = zpKvZapisi_().map(function (z) { return { d: z.datum, kat: z.kat, n: z.naslov, b: Number(z.brojKomada) || 1 }; }); } catch (e) {}
  return { danas: Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'), pocetak: Utilities.formatDate(pp, TZ, 'yyyy-MM-dd'), termini: termini, korisnici: korisnici, prijave: prijave,
    kv: kv, znsStupci: znsStupci, upisStupac: upisStupac };
}

// ─── KORISNICI: povjerljiva mapa, O1/O2 i osobne (izvan dijeljenih mapa provedbe) ───
var ZP_KOR_MAPA = 'Zajedno za bolje sutra – korisnici (povjerljivo)';
// Predlošci O1, O2 i suglasnosti (ZZBS) – ID-ove upisuje funkcija postavi (mapa „Predlošci”).
var ZP_PRED_O1 = PropertiesService.getScriptProperties().getProperty('PRED_O1') || '';
var ZP_PRED_O2 = PropertiesService.getScriptProperties().getProperty('PRED_O2') || '';
var ZP_PRED_SUG = PropertiesService.getScriptProperties().getProperty('PRED_SUG') || '';
var ZP_DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
function zpKorMapa_() {
  var pr = PropertiesService.getScriptProperties(), id = pr.getProperty('ZP_KOR_MAPA');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  var root = zzNadmapa_(), it = root.getFoldersByName(ZP_KOR_MAPA);
  var f = it.hasNext() ? it.next() : root.createFolder(ZP_KOR_MAPA);
  try { f.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE); } catch (e) {}
  pr.setProperty('ZP_KOR_MAPA', f.getId());
  return f;
}
function zpZnsZaDatum_(ymd) { try { return 'ZNS' + znsMjesec_(parseYmd_(ymd)).n; } catch (e) { return 'ZNS1'; } }
function zpHrDatum_(v, t) {
  if (v instanceof Date) return Utilities.formatDate(v, TZ, 'd. M. yyyy.');
  var m = String(t || v || '').match(/(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})/);
  return m ? Number(m[1]) + '. ' + Number(m[2]) + '. ' + m[3] + '.' : String(t || v || '');
}
function zpXml_(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function zpCisto_(s) { return String(s || '').trim().replace(/[\\\/:*?"<>|]+/g, ''); }
/** Mapa osobe: NOVI KORISNICI ZNSn/<rbr>.Ime_Prezime (rbr redom u toj mapi). Pamti se po ID-u. */
function zpMapaOsobe_(r, stvori) {
  var pr = PropertiesService.getScriptProperties(), kljuc = 'mapaK_' + r['ID'], id = pr.getProperty(kljuc);
  if (id) { try { return { f: DriveApp.getFolderById(id), rbr: Number(pr.getProperty(kljuc + '_rbr')) || 0 }; } catch (e) {} }
  if (!stvori) return null;
  var du = zpYmd_(r['Datum ulaska']) || Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
  var znsNaziv = 'NOVI KORISNICI ' + zpZnsZaDatum_(du), root = zpKorMapa_();
  var it = root.getFoldersByName(znsNaziv), zm = it.hasNext() ? it.next() : root.createFolder(znsNaziv);
  var max = 0, fi = zm.getFolders();
  while (fi.hasNext()) { var m = fi.next().getName().match(/^(\d+)\./); if (m) max = Math.max(max, Number(m[1])); }
  var rbr = max + 1;
  var f = zm.createFolder(rbr + '.' + zpCisto_(r['Ime']).replace(/\s+/g, '_') + '_' + zpCisto_(r['Prezime']).replace(/\s+/g, '_'));
  pr.setProperty(kljuc, f.getId()); pr.setProperty(kljuc + '_rbr', String(rbr));
  return { f: f, rbr: rbr, zns: znsNaziv };
}
/** Popuni DOCX predložak (zamjena {{OZNAKA}} u word/document.xml). */
function zpDocx_(predId, zam, naziv, folder) {
  if (!predId) throw new Error('Predlošci O1/O2/suglasnosti nisu postavljeni – pokrenite funkciju postavi (mapa „Predlošci”).');
  var dij = Utilities.unzip(DriveApp.getFileById(predId).getBlob().setContentType('application/zip')).map(function (b) {
    if (b.getName() !== 'word/document.xml') return b;
    var x = b.getDataAsString('UTF-8');
    Object.keys(zam).forEach(function (k) { x = x.split('{{' + k + '}}').join(zpXml_(zam[k])); });
    return Utilities.newBlob(x, 'application/xml', 'word/document.xml');
  });
  var z = Utilities.zip(dij, naziv); z.setContentType(ZP_DOCX);
  var st = folder.getFilesByName(naziv); while (st.hasNext()) st.next().setTrashed(true);
  return folder.createFile(z);
}
/** Ulazni (O1), izlazni (O2) obrazac i suglasnost za korisnika → u njegovu mapu; upisuje „Mapa” u list Korisnici. */
function zpObrasci_(idK) {
  var kor = zpCitaj_('Korisnici'), r = kor.redovi.filter(function (x) { return String(x['ID']) === String(idK); })[0];
  if (!r) throw new Error('Korisnik ' + idK + ' nije u bazi.');
  var M = zpMapaOsobe_(r, true), ime = String(r['Ime'] || '').trim(), prez = String(r['Prezime'] || '').trim();
  var spol = String(r['Spol'] || '');
  var zensko = /^ž/i.test(spol) ? true : /^m/i.test(spol) ? false : /a$/i.test(ime);
  var oib = String(r['OIB'] || '').replace(/\D/g, ''), adresa = String(r['Adresa'] || '').trim(), naselje = String(r['Naselje'] || '').trim();
  var du = zpHrDatum_(r['Datum ulaska'], r['Datum ulaska#t']), tel = String(r['Telefon'] || '').trim();
  var pre = M.rbr + '_' + zpCisto_(ime) + ' ' + zpCisto_(prez);
  var drT = zpHrDatum_(r['Datum rođenja'], r['Datum rođenja#t']).match(/(\d{1,2})\. (\d{1,2})\. (\d{4})/);
  var drZ = drT ? ('0' + drT[1]).slice(-2) + ('0' + drT[2]).slice(-2) + drT[3] : '';
  var z1 = { IME: ime, PREZIME: prez, SPOL: zensko ? '☒ Ženski    ☐ Muški' : '☐ Ženski    ☒ Muški', ADRESA: [adresa, naselje].filter(String).join(', '), NASELJE: naselje,
    ZUP: String(r['Županija'] || '').trim() || 'Grad Zagreb', EMAIL: String(r['E-mail'] || r['Email'] || '').trim(), TEL: tel, DU: du, DU2: du };
  for (var b = 1; b <= 11; b++) z1['B' + b] = oib.charAt(b - 1) || '';
  for (var dd = 1; dd <= 8; dd++) z1['D' + dd] = drZ.charAt(dd - 1) || '';
  var o1 = zpDocx_(ZP_PRED_O1, z1, pre + '_Ulazni obrazac O1.docx', M.f);
  var z2 = { IME: ime, PREZIME: prez };
  for (var i = 1; i <= 11; i++) z2['O' + i] = oib.charAt(i - 1) || '';
  var o2 = zpDocx_(ZP_PRED_O2, z2, pre + '_Izlazni obrazac O2.docx', M.f);
  var sg = zpDocx_(ZP_PRED_SUG, { IMEPREZ: ime + ' ' + prez, OIB: oib || '______________________________', DU: du || '____________________ 2026.' }, pre + '_Suglasnost.docx', M.f);
  try {
    var ix = kor.zag.indexOf('Mapa');
    if (ix >= 0) { var c = kor.sh.getRange(r._red, ix + 1); if (!String(c.getValue()).trim()) c.setValue(ZP_KOR_MAPA + ' › ' + (M.f.getParents().hasNext() ? M.f.getParents().next().getName() + ' › ' : '') + M.f.getName()); }
  } catch (e) {}
  return { mapa: M.f.getName(), url: M.f.getUrl(), rbr: M.rbr, o1: o1.getName(), o2: o2.getName(), suglasnost: sg.getName() };
}
/** API: ponovno izradi O1/O2 (npr. nakon dopune OIB-a). p = { idKorisnika } */
function zpObrasciKorisnika_(p) { return zpObrasci_((p || {}).idKorisnika); }
/** p = { idKorisnika, b64, mime, ext, cid } → osobna u mapu osobe (ili „Osobne – postojeći korisnici”) i oznaka u listu Korisnici. */
function zpOsobnaSpremi_(p) {
  p = p || {};
  if (!p.idKorisnika || !p.b64) throw new Error('Nedostaje osoba ili datoteka osobne.');
  var kor = zpCitaj_('Korisnici');
  var r = kor.redovi.filter(function (x) { return String(x['ID']) === String(p.idKorisnika); })[0];
  if (!r) throw new Error('Korisnik ' + p.idKorisnika + ' nije u bazi.');
  var M = zpMapaOsobe_(r, false), mapa;
  if (M) mapa = M.f; else { var root = zpKorMapa_(), it = root.getFoldersByName('Osobne – postojeći korisnici'); mapa = it.hasNext() ? it.next() : root.createFolder('Osobne – postojeći korisnici'); }
  if (p.cid) { var bilo = zpNadjiPoCid_(mapa.getId(), p.cid); if (bilo) return bilo; }
  var dan = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
  var osn = (M ? M.rbr + '_' : r['ID'] + '_') + [r['Ime'], r['Prezime']].map(function (s) { return zpCisto_(s).replace(/\s+/g, '_'); }).join('_') + '_Osobna_iskaznica_' + dan;
  var ext = String(p.ext || 'jpg').replace(/[^a-z0-9]/gi, '') || 'jpg', n = 1, naziv;
  do { naziv = osn + '_' + (n < 10 ? '0' : '') + n + '.' + ext; n++; } while (mapa.getFilesByName(naziv).hasNext());
  var f = mapa.createFile(Utilities.newBlob(Utilities.base64Decode(p.b64), p.mime || 'image/jpeg', naziv));
  if (p.cid) f.setDescription('zp-cid:' + p.cid);
  try {
    var zag = kor.zag, ix = -1;
    for (var j = 0; j < zag.length; j++) if (/osobna/i.test(zag[j]) && !/broj|br\./i.test(zag[j])) { ix = j; break; }
    if (ix < 0) { ix = kor.sh.getLastColumn(); kor.sh.getRange(1, ix + 1).setValue('Osobna iskaznica (foto)'); }
    var c = kor.sh.getRange(r._red, ix + 1);
    var stara = String(c.getValue()).trim();
    if (!stara || /^NEMA/i.test(stara)) c.setValue('DA – ' + Utilities.formatDate(new Date(), TZ, 'dd.MM.yyyy.') + ' (aplikacija)');
  } catch (e) {}
  return { id: f.getId(), naziv: naziv, url: f.getUrl() };
}


// ─── MJESEČNA PRIJAVA IZ POTPISNE LISTE ───
/**
 * Osobe s potpisne liste jednog termina (prva lista u mjesecu) prijavljuju se na sve odabrane termine tog mjeseca.
 * Datum i vrijeme prijave = datum termina s liste, početak termina + 1–3 min po osobi (redom kao na listi).
 * Na terminu s liste dobivaju „Dolazak: DA”, na ostalim terminima samo prijavu.
 * Ako osoba već ima prijavu na neki termin (npr. s ranije liste), ta se prijava ne dira – vrijedi prva.
 * p = { termin: t, korisnici: ['ID', …], novi: [{ime, prezime, god}], termini: ['ID termina', …], cid }
 * → { osoba, dodano, preskoceno, novihKorisnika, termina }
 */
function zzPrijaveMjesecIzListe_(p) {
  p = p || {};
  var t = p.termin;
  if (!t || !t.kljuc || !t.datum) throw new Error('Nije odabran termin potpisne liste.');
  var cache = CacheService.getScriptCache();
  if (p.cid) { var b = cache.get('pm_' + p.cid); if (b) return JSON.parse(b); }
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) throw new Error('Sustav je zauzet, pokušajte ponovno.');
  var rez;
  try {
    var kor = zpCitaj_('Korisnici'), poId = {};
    kor.redovi.forEach(function (r) { poId[String(r['ID'])] = r; });
    var ids = (p.korisnici || []).map(String), novihKorisnika = 0;
    (p.novi || []).forEach(function (n) {
      var ime = String(n.ime || '').trim(), prez = String(n.prezime || '').trim();
      if (!ime || !prez) return;
      var isti = kor.redovi.filter(function (r) { return zpNorm_(r['Ime']) === zpNorm_(ime) && zpNorm_(r['Prezime']) === zpNorm_(prez); })[0];
      if (isti) { ids.push(String(isti['ID'])); return; }
      var id = zpNoviIdKorisnika_(kor.redovi);
      var red = { 'ID': id, 'Ime': ime, 'Prezime': prez, 'Datum rođenja': n.god ? String(n.god) : '', 'Županija': 'Grad Zagreb',
        'Datum ulaska': zpPodne_(t.datum), 'Izvor': 'Potpisna lista – mjesečna prijava (mobilna aplikacija)', 'Status': 'AKTIVAN',
        'Napomena': 'Upisano s potpisne liste ' + t.datum, 'Osobna iskaznica (foto)': 'NEMA – donijeti osobnu' };
      zpDodajRetke_('Korisnici', [red]);
      red._red = 0; kor.redovi.push(red); poId[id] = red; ids.push(id); novihKorisnika++;
    });

    // termini mjeseca (uvijek uključen i termin s liste)
    var ym = String(t.datum).slice(0, 7), pp = ym.split('-');
    var zadnji = new Date(Number(pp[0]), Number(pp[1]), 0).getDate();
    var sviT = {};
    apiTermini(ym + '-01', ym + '-' + pad2_(zadnji)).forEach(function (x) { sviT[x.kljuc] = x; });
    if (!sviT[t.kljuc]) sviT[t.kljuc] = t;
    var ciljevi = [t.kljuc].concat((p.termini || []).map(String)).filter(function (k, i, a) { return a.indexOf(k) === i && sviT[k]; })
      .map(function (k) { return sviT[k]; })
      .sort(function (a, b) { return (a.datum + (a.pocetak || '')).localeCompare(b.datum + (b.pocetak || '')); });

    var postojeci = {}, zadnjeVrijeme = '';
    zpCitaj_('Prijave').redovi.forEach(function (r) {
      var k = String(r['ID termina'] || '');
      if (!k) return;
      postojeci[k + '|' + String(r['ID korisnika'])] = true;
      if (k === String(t.kljuc) && /^Upisano s potpisne liste/i.test(String(r['Napomena'] || '')) && String(r['Vrijeme prijave#t']) > zadnjeVrijeme) zadnjeVrijeme = String(r['Vrijeme prijave#t']);
    });

    var sek = zpMinute_(zadnjeVrijeme || t.pocetak || '08:00') * 60 + (zadnjeVrijeme ? Number(zadnjeVrijeme.split(':')[2] || 0) : 0);
    var datumListe = zpPodne_(t.datum);
    var dl = String(t.datum).split('-'), datumTxt = Number(dl[2]) + '.' + Number(dl[1]) + '.' + dl[0] + '.';
    var redovi = [], preskoceno = 0, vidjeno = {}, osoba = 0;
    ids.forEach(function (idK) {
      if (vidjeno[idK]) return;
      vidjeno[idK] = true;
      var r = poId[idK];
      if (!r) { preskoceno++; return; }
      osoba++;
      sek += 60 + Math.floor(Math.random() * 121);          // 1–3 minute razmaka, redom kao na listi
      var vrijemePr = pad2_(Math.floor(sek / 3600) % 24) + ':' + pad2_(Math.floor(sek / 60) % 60) + ':' + pad2_(sek % 60);
      ciljevi.forEach(function (tt) {
        if (postojeci[tt.kljuc + '|' + idK]) { preskoceno++; return; }
        postojeci[tt.kljuc + '|' + idK] = true;
        var naListi = String(tt.kljuc) === String(t.kljuc);
        var o = {
          'ID prijave': 'PL-' + tt.kljuc + '-' + idK, 'Datum prijave': datumListe, 'Vrijeme prijave': vrijemePr,
          'ID korisnika': idK, 'Ime': r['Ime'], 'Prezime': r['Prezime'], 'Datum rođenja': r['Datum rođenja'],
          'OIB': String(r['OIB'] || ''), 'Telefon': String(r['Telefon'] || ''),
          'ID termina': tt.kljuc, 'Šifra': tt.sifra, 'Aktivnost': tt.aktivnost, 'Datum termina': zpPodne_(tt.datum),
          'Vrijeme termina': (tt.pocetak || '') + (tt.zavrsetak && tt.zavrsetak !== tt.pocetak ? '–' + tt.zavrsetak : ''),
          'Lokacija': tt.lokacija, 'Mjesto održavanja': tt.mjesto || '', 'QR lokacija': tt.lokacija,
          'Privola': 'na ispisanoj prijavnici', 'Uređaj': 'Mobilna aplikacija (koordinatorica)',
          'Napomena': naListi ? 'Upisano s potpisne liste' : 'Mjesečna prijava s potpisne liste ' + datumTxt
        };
        if (naListi) o['Dolazak'] = 'DA';
        redovi.push(o);
      });
    });
    zpDodajRetke_('Prijave', redovi);
    rez = { osoba: osoba, dodano: redovi.length, preskoceno: preskoceno, novihKorisnika: novihKorisnika, termina: ciljevi.length };
    if (p.cid) cache.put('pm_' + p.cid, JSON.stringify(rez), 21600);
  } finally {
    lock.releaseLock();
  }
  return rez;
}

// ─── PREPOZNAVANJE IMENA S POTPISNE LISTE (Google OCR) ───
/**
 * Fotografija ili PDF potpisne liste → tekst (Google Drive OCR, hrvatski) → osobe s liste usporedi s bazom korisnika.
 * Privremeni Google dokument odmah se briše. b64 = sadržaj datoteke (base64), mime = image/jpeg | image/png | application/pdf
 * → { tekst, osobe: [{ ime, prezime, korisnik: {id, ime, prezime} | null, sigurnost: 0–1 }] }
 */
function zzOcrListe_(b64, mime) {
  if (!b64) throw new Error('Nema slike potpisne liste.');
  var tok = ScriptApp.getOAuthToken(), granica = 'zzbs' + Date.now();
  var meta = JSON.stringify({ name: 'ZZBS_ocr_privremeno_' + Date.now(), mimeType: 'application/vnd.google-apps.document' });
  var bajt = Utilities.base64Decode(b64);
  var tijelo = Utilities.newBlob('--' + granica + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + meta + '\r\n--' + granica + '\r\nContent-Type: ' + (mime || 'image/jpeg') + '\r\n\r\n').getBytes()
    .concat(bajt).concat(Utilities.newBlob('\r\n--' + granica + '--').getBytes());
  var r = UrlFetchApp.fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&ocrLanguage=hr&fields=id', {
    method: 'post', contentType: 'multipart/related; boundary=' + granica, payload: tijelo,
    headers: { Authorization: 'Bearer ' + tok }, muteHttpExceptions: true });
  if (r.getResponseCode() >= 300) throw new Error('Prepoznavanje teksta nije uspjelo (' + r.getResponseCode() + ').');
  var id = JSON.parse(r.getContentText()).id, tekst = '';
  try {
    var e = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + id + '/export?mimeType=text/plain',
      { headers: { Authorization: 'Bearer ' + tok }, muteHttpExceptions: true });
    tekst = e.getContentText('UTF-8');
  } finally {
    try { UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + id, { method: 'delete', headers: { Authorization: 'Bearer ' + tok }, muteHttpExceptions: true }); } catch (x) {}
  }
  return { tekst: tekst, osobe: zzOsobeIzTeksta_(tekst), zaglavlje: zzZaglavljeListe_(tekst) };
}

/** Iz teksta potpisne liste čita šifru aktivnosti, datum, vrijeme i mjesto (zaglavlje Majinih potpisnih lista). */
function zzZaglavljeListe_(tekst) {
  var t = String(tekst || ''), z = {};
  var s = t.match(/\bA\s?\.?\s?(\d)(?:\s?\.\s?(\d))?(?:\s?\.\s?(\d))?(?:\s?\.\s?(\d))?\.?\s?([a-cA-C])?\b/);
  if (s) z.sifra = 'A.' + [s[1], s[2], s[3], s[4]].filter(function (x) { return x; }).join('.') + (s[5] ? '.' + s[5].toUpperCase() : '');
  var d = t.match(/(\d{1,2})\s?\.\s?(\d{1,2})\s?\.\s?(20\d{2})/);
  if (d) z.datum = d[3] + '-' + pad2_(+d[2]) + '-' + pad2_(+d[1]);
  var v = t.match(/\b(\d{1,2})(?:[:.](\d{2}))?\s?[-–]\s?(\d{1,2})(?:[:.](\d{2}))?\s?(?:h|sati)?\b/);
  if (v && +v[1] < 24 && +v[3] < 24 && +v[3] > +v[1]) { z.od = pad2_(+v[1]) + ':' + (v[2] || '00'); z.do = pad2_(+v[3]) + ':' + (v[4] || '00'); }
  if (/Dubrav|Gavazz/i.test(t)) z.lokacija = 'Dubrava'; else if (/Prerado|MUH|33\s?\/?\s?3|3313/i.test(t)) z.lokacija = 'MUH';
  var n = t.match(/A\.?\d[\d.]*\s?[a-cA-C]?\s+([A-ZČĆŽŠĐ][A-ZČĆŽŠĐ \-]{4,})/);
  if (n) z.naziv = n[1].trim();
  return z;
}

// ─── PREGLED MAPA NA DISKU (za uvoz dosadašnje dokumentacije) ───
/** Stablo mape: mape i datoteke (naziv, vrsta, veličina, izmjena, id) do zadane dubine; najviše ~4000 stavki. */
function zzStablo_(folderId, dubina) {
  dubina = Math.min(Number(dubina) || 4, 8);
  var n = 0, MAX = 4000;
  var hodaj = function (f, d) {
    var o = { n: f.getName(), id: f.getId(), m: [], d: [] };
    if (d <= 0 || n > MAX) return o;
    var fi = f.getFiles();
    while (fi.hasNext() && n < MAX) { var x = fi.next(); n++; o.d.push({ n: x.getName(), id: x.getId(), t: x.getMimeType().replace('application/vnd.openxmlformats-officedocument.', '').replace('application/vnd.google-apps.', 'g.'), s: x.getSize(), u: Utilities.formatDate(x.getDateCreated(), TZ, 'yyyy-MM-dd') }); }
    var fo = f.getFolders();
    while (fo.hasNext() && n < MAX) { n++; o.m.push(hodaj(fo.next(), d - 1)); }
    return o;
  };
  return hodaj(DriveApp.getFolderById(folderId), dubina);
}


function zzSlicnost_(a, b) {
  a = zpNorm_(a); b = zpNorm_(b);
  if (!a || !b) return 0;
  if (a === b) return 1;
  var m = a.length, n = b.length, d = [], i, j;
  for (i = 0; i <= m; i++) { d[i] = [i]; }
  for (j = 1; j <= n; j++) d[0][j] = j;
  for (i = 1; i <= m; i++) for (j = 1; j <= n; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
  return 1 - d[m][n] / Math.max(m, n);
}

/** Iz teksta potpisne liste izdvaja osobe (redom kao na listi) i traži ih u bazi korisnika.
 *  Google OCR tablicu obično čita po stupcima: prvo sva imena (stupac IME), zatim sva prezimena (stupac PREZIME) –
 *  zato se imena i prezimena spajaju po redoslijedu. Ako zaglavlja nema, uzimaju se susjedni parovi riječi. */
function zzOsobeIzTeksta_(tekst) {
  var sve = String(tekst || '').replace(/\r/g, '').split(/\s+/).map(function (w) { return w.replace(/^[^A-Za-zČĆŽŠĐčćžšđ0-9]+|[^A-Za-zČĆŽŠĐčćžšđ0-9.]+$/g, ''); }).filter(String);
  var jeRijec = function (w) { return w.length >= 2 && /^[A-Za-zČĆŽŠĐčćžšđ]+$/.test(w); };
  var jeVelika = function (w) { return w === w.toUpperCase(); };
  var zabrana = /^(ime|prezime|kontakt|potpis|br|datum|mjesto|trajanje|potpisna|lista|proveditelja|provoditelja)$/i;
  var nadji = function (re, od) { for (var i = od || 0; i < sve.length; i++) if (re.test(sve[i])) return i; return -1; };
  var parovi = [];
  var iP = nadji(/^PREZIME$/i), iK = iP >= 0 ? nadji(/^(Kontakt|POTPIS)$/i, iP + 1) : -1;
  if (iP >= 0 && iK > iP) {
    var iB = -1; for (var i = iP - 1; i >= 0; i--) if (/^Br\.?$/i.test(sve[i])) { iB = i; break; }
    if (iB < 0) iB = Math.max(0, nadji(/^IME$/i) - 12);
    var imena = sve.slice(iB + 1, iP).filter(function (w) { return jeRijec(w) && jeVelika(w) && !zabrana.test(w); });
    var prez = sve.slice(iP + 1, iK).filter(function (w) { return jeRijec(w) && !zabrana.test(w); });
    for (i = 0; i < Math.max(imena.length, prez.length); i++) parovi.push([imena[i] || '', prez[i] || '']);
  }
  if (!parovi.length) {
    var r = sve.filter(function (w) { return jeRijec(w) && jeVelika(w) && w.length >= 3 && !zabrana.test(w); });
    for (i = 0; i + 1 < r.length; i += 2) parovi.push([r[i], r[i + 1]]);
  }
  var kor = zpCitaj_('Korisnici').redovi.filter(function (x) { return x['ID'] && x['Ime'] && x['Prezime']; });
  var vel = function (w) { w = String(w || '').toLowerCase(); return w.charAt(0).toUpperCase() + w.slice(1); };
  var osobe = [], vidjeni = {};
  parovi.forEach(function (p) {
    var a = p[0], b = p[1];
    if (!a && !b) return;
    var naj = null, najS = 0;
    kor.forEach(function (x) {
      var s1 = a && b ? (zzSlicnost_(a, x['Ime']) + zzSlicnost_(b, x['Prezime'])) / 2 : zzSlicnost_(a || b, a ? x['Ime'] : x['Prezime']) * 0.8;
      var s2 = a && b ? (zzSlicnost_(b, x['Ime']) + zzSlicnost_(a, x['Prezime'])) / 2 : 0;
      var sc = Math.max(s1, s2);
      if (sc > najS) { najS = sc; naj = x; }
    });
    if (naj && najS >= 0.72 && !vidjeni[naj['ID']]) {
      vidjeni[naj['ID']] = true;
      osobe.push({ ime: String(naj['Ime']), prezime: String(naj['Prezime']), korisnik: { id: String(naj['ID']), ime: String(naj['Ime']), prezime: String(naj['Prezime']) }, sigurnost: Math.round(najS * 100) / 100, procitano: (a + ' ' + b).trim() });
    } else if (!naj || najS < 0.72) {
      osobe.push({ ime: vel(a), prezime: vel(b), korisnik: null, sigurnost: Math.round(najS * 100) / 100, procitano: (a + ' ' + b).trim(),
        slicno: naj && najS >= 0.5 ? { id: String(naj['ID']), ime: String(naj['Ime']), prezime: String(naj['Prezime']) } : null });
    }
  });
  return osobe;
}


// ─── UVOZ DOSADAŠNJE DOKUMENTACIJE (ZNS1, ZNS2) ───
/** paket = [{ t: termin (kao apiTermini), ids: [ID datoteka na Disku] }] – u mapu svakog termina dodaje prečace
 *  na originalne datoteke (originali ostaju na svom mjestu). Ponovni poziv ne udvostručuje prečace. */
function zzUvozPovezi_(paket) {
  var poc = Date.now(), gotovo = [];
  (paket || []).forEach(function (p) {
    if (Date.now() - poc > 270000) return;
    var info = apiOtvoriTermin(p.t), folder = DriveApp.getFolderById(info.folderId), ima = {};
    var it = folder.getFiles();
    while (it.hasNext()) { var f = it.next(); if (f.getMimeType() === 'application/vnd.google-apps.shortcut') { try { ima[f.getTargetId()] = 1; } catch (e) {} } }
    var n = 0;
    (p.ids || []).forEach(function (id) {
      if (ima[id]) return;
      try { var pr = DriveApp.createShortcut(id); pr.moveTo(folder); n++; } catch (e) {}
    });
    apiStanjeMape(info.folderId, p.t);
    gotovo.push({ kljuc: p.t.kljuc, dodano: n, mapa: info.putanja });
  });
  return gotovo;
}
