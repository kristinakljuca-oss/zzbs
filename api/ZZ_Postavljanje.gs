/**
 * ZAJEDNO ZA BOLJE SUTRA – jednokratno postavljanje na Google računu projekta (Majin Disk)
 *
 * 1. U ZZ_WEB_ADRESA niže upišite adresu objavljene aplikacije (GitHub Pages), npr. https://racun.github.io/zzbs/
 * 2. Odaberite funkciju  postavi  → ▶ Pokreni → dopustite pristup.
 *    Izradi: mapu „Zajedno za bolje sutra – provedba” (1. Provedba usluga, 2. Vidljivost, Kalendari aktivnosti, Predlošci),
 *    povjerljivu mapu „Zajedno za bolje sutra – korisnici (povjerljivo)”, tablicu „Zajedno za bolje sutra – baza”
 *    (Termini, Korisnici, Prijave, Aktivnosti, Postavke, Provedba, Provedba_mape, Vidljivost, Potpisne_obrada),
 *    predloške O1, O2 i suglasnosti i PRISTUPNI KLJUČ (vidi Zapisnik izvršavanja).
 * 3. Implementiraj → Nova implementacija → Web-aplikacija (Izvrši kao: Ja · Pristup: Bilo tko) → URL …/exec u aplikaciju.
 * Funkciju postavi smijete pokrenuti više puta – ništa se ne briše ni ne udvostručuje.
 */
var ZZ_WEB_ADRESA = '';   // ← npr. 'https://racun.github.io/zzbs/' (s kosom crtom na kraju)
var ZZ_TABLICA_NAZIV = 'Zajedno za bolje sutra – baza';
// ID postojeće mape projekta na Disku (npr. MUH › Zajedno za bolje sutra) – u njoj se izradi mapa APLIKACIJA sa svim mapama i tablicom.
// Prazno = korijen Diska.
var ZZ_NADMAPA_ID = '';
var ZZ_NADMAPA_NAZIV = 'APLIKACIJA';

var ZZ_LISTOVI = {
  Termini: ['ID termina', 'Datum', 'Početak', 'Završetak', 'Šifra', 'Aktivnost', 'Kratki naziv', 'Lokacija', 'Mjesto održavanja', 'Voditelj',
    'Aktivan', 'Status', 'Boja', 'Web', 'Opis', 'Redaka', 'Izvor', 'Ažurirano'],
  Korisnici: ['ID', 'Ime', 'Prezime', 'Datum rođenja', 'OIB', 'Spol', 'Adresa', 'Naselje', 'Županija', 'Telefon', 'E-mail', 'Datum ulaska',
    'Vrijeme zaprimanja', 'ZNS', 'Izvor', 'Status', 'Napomena', 'Osobna iskaznica (foto)', 'Mapa'],
  Prijave: ['ID prijave', 'Datum prijave', 'Vrijeme prijave', 'ID korisnika', 'Ime', 'Prezime', 'Datum rođenja', 'OIB', 'Telefon', 'ID termina',
    'Šifra', 'Aktivnost', 'Datum termina', 'Vrijeme termina', 'Lokacija', 'Mjesto održavanja', 'QR lokacija', 'Privola', 'Uređaj', 'Dolazak',
    'PDF prijavnica', 'Napomena'],
  Aktivnosti: ['Šifra', 'Aktivnost', 'MUH', 'Dubrava', 'Voditelj', 'Voditelj – MUH', 'Voditelj – Dubrava'],
  Postavke: ['Ključ', 'Vrijednost', 'Opis']
};
var ZZ_AKTIVNOSTI = [
  ['A.1.1', 'Audio priče, podcasti i glazba (edukacija OCD)', 'DA', '', '', '', ''],
  ['A.1.2', 'Umjetna inteligencija (edukacija OCD)', 'DA', '', '', '', ''],
  ['A.1.3', 'Psihološko razumijevanje starenja (edukacija OCD)', 'DA', '', '', '', ''],
  ['A.1.4', 'Komunikacija sa svrhom (edukacija OCD)', 'DA', '', '', '', ''],
  ['A.1.5', 'Mentalna vitalnost i motivacija (edukacija OCD)', 'DA', '', '', '', ''],
  ['A.1.6', 'Samoregulacija i briga o sebi za stručnjake (edukacija OCD)', 'DA', '', '', '', ''],
  ['A.1.7', 'Uključivanje horizontalnih pitanja u rad sa starijima (edukacija OCD)', 'DA', '', '', '', ''],
  ['A.2.1.A', 'Početni tečaj informatike', 'DA', '', 'Ivana Bišćan', '', ''],
  ['A.2.1.B', 'Napredni tečaj informatike', 'DA', '', '', '', ''],
  ['A.2.1.C', 'Radionice korištenja pametnih uređaja', 'DA', '', '', '', ''],
  ['A.2.2.1.A', 'Tečaj nordijskog hodanja', 'DA', '', 'Snježana Grdanovski', '', ''],
  ['A.2.2.1.B', 'Sportsko-rekreativne radionice', 'DA', 'DA', '', '', ''],
  ['A.2.2.1.C', 'Grupne vježbe', 'DA', 'DA', '', '', ''],
  ['A.2.2.A', 'Jednodnevni izlet', 'DA', 'DA', '', '', ''],
  ['A.2.2.B', 'Kreativne radionice', 'DA', 'DA', '', '', ''],
  ['A.2.3', 'Javno-zdravstvena manifestacija', 'DA', 'DA', '', '', ''],
  ['A6', 'Individualno pravno savjetovanje', 'DA', 'DA', '', '', ''],
  ['A7', 'Info kutak – informiranje starijih osoba', 'DA', 'DA', '', '', '']
];
var ZZ_POSTAVKE = [
  ['NAZIV_PROJEKTA', 'Zajedno za bolje sutra', 'Naziv na prijavnicama i obrascima'],
  ['KODNI_BROJ', 'SF.3.4.08.06.0096', ''],
  ['PROVODITELJ', 'Matica umirovljenika Hrvatske, Preradovićeva 33/3, Zagreb', ''],
  ['CILJNA_SKUPINA', 'starije osobe 55+ i umirovljenici', ''],
  ['POCETAK_PROJEKTA', '2026-05-25', 'Početak provedbe (GGGG-MM-DD) – iz njega se računaju ZNS razdoblja, mjeseci i projektne godine.'],
  ['TRAJANJE_MJ', '33', 'Trajanje provedbe u mjesecima'],
  ['MAPA_PRIJAVNICE_ID', '', 'Neobavezno: ID mape za mjesečne prijavnice (inače „3. Prijavnice za potpis”)']
];

function postavi() {
  var pr = PropertiesService.getScriptProperties();
  if (ZZ_WEB_ADRESA) pr.setProperty('WEB_ADRESA', ZZ_WEB_ADRESA.replace(/\/?$/, '/'));
  var root = korijen_();
  podmapa_(root, USLUGE_FOLDER_NAME);
  podmapa_(root, KALENDARI_FOLDER_NAME);
  podmapa_(root, '2. Vidljivost');
  podmapa_(root, '3. Prijavnice za potpis');

  // tablica
  var ss = null, id = pr.getProperty('TABLICA_ID');
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; } }
  if (!ss) {
    ss = SpreadsheetApp.create(ZZ_TABLICA_NAZIV);
    DriveApp.getFileById(ss.getId()).moveTo(zzNadmapa_());
    pr.setProperty('TABLICA_ID', ss.getId());
  }
  SPREADSHEET_ID = ss.getId();
  Object.keys(ZZ_LISTOVI).forEach(function (n) {
    var sh = ss.getSheetByName(n);
    if (!sh) {
      sh = ss.insertSheet(n);
      sh.getRange(1, 1, 1, ZZ_LISTOVI[n].length).setValues([ZZ_LISTOVI[n]]).setFontWeight('bold').setBackground('#5B2A1A').setFontColor('#ffffff');
      sh.setFrozenRows(1);
      if (n === 'Aktivnosti') sh.getRange(2, 1, ZZ_AKTIVNOSTI.length, ZZ_AKTIVNOSTI[0].length).setValues(ZZ_AKTIVNOSTI);
      if (n === 'Postavke') { sh.getRange('B:B').setNumberFormat('@'); sh.getRange(2, 1, ZZ_POSTAVKE.length, 3).setValues(ZZ_POSTAVKE); }
      if (n === 'Termini') { sh.getRange('A:A').setNumberFormat('@'); sh.getRange('B:B').setNumberFormat('dd.mm.yyyy'); sh.getRange('C:D').setNumberFormat('@'); }
      if (n === 'Korisnici') sh.getRange('E:E').setNumberFormat('@');
    }
  });
  ['Sheet1', 'List1', 'List 1', 'Tabelle1'].forEach(function (n) { var s = ss.getSheetByName(n); if (s && ss.getSheets().length > 1) ss.deleteSheet(s); });
  citajMapiranje_();
  listProvedba_();
  zpVidList_();
  zpPotpisneList_();

  // povjerljiva mapa korisnika
  var kor = zpKorMapa_();

  // predlošci O1, O2, suglasnost (ZZBS) – s objavljene aplikacije ili ručno u mapu „Predlošci”
  var pred = podmapa_(root, 'Predlošci');
  var poruke = [];
  [['PRED_O1', 'O1.docx'], ['PRED_O2', 'O2.docx'], ['PRED_SUG', 'Suglasnost.docx']].forEach(function (x) {
    var naziv = 'ZZBS_predlozak_' + x[1];
    var it = pred.getFilesByName(naziv), f = it.hasNext() ? it.next() : null;
    if (!f) {
      var web = pr.getProperty('WEB_ADRESA');
      if (web) {
        try {
          var r = UrlFetchApp.fetch(web + 'predlosci/' + x[1], { muteHttpExceptions: true });
          if (r.getResponseCode() === 200) f = pred.createFile(r.getBlob().setName(naziv));
        } catch (e) {}
      }
    }
    if (f) pr.setProperty(x[0], f.getId());
    else poruke.push('NEDOSTAJE predložak ' + naziv + ' – upišite ZZ_WEB_ADRESA (aplikacija mora biti objavljena) ili ga ručno stavite u mapu Predlošci pa ponovno pokrenite postavi.');
  });

  if (!pr.getProperty('API_TOKEN')) pr.setProperty('API_TOKEN', Utilities.getUuid().replace(/-/g, '').slice(0, 24));
  UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/about?fields=user', { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } });

  Logger.log('GOTOVO.\nGlavna mapa: ' + root.getUrl() + '\nKorisnici (povjerljivo): ' + kor.getUrl() + '\nTablica: ' + ss.getUrl() +
    '\n\nPRISTUPNI KLJUČ za aplikaciju: ' + pr.getProperty('API_TOKEN') +
    (poruke.length ? '\n\n' + poruke.join('\n') : '\nPredlošci O1, O2 i suglasnosti: u redu.') +
    '\n\nProvjerite u tablici, list Postavke: POCETAK_PROJEKTA.' +
    '\nSljedeći korak: Implementiraj → Nova implementacija → Web-aplikacija (Izvrši kao: Ja · Pristup: Bilo tko).');
}

/** Novi pristupni ključ (stari prestaje vrijediti). */
function postaviPristupniKljuc() {
  var t = Utilities.getUuid().replace(/-/g, '').slice(0, 24);
  PropertiesService.getScriptProperties().setProperty('API_TOKEN', t);
  Logger.log('PRISTUPNI KLJUČ za mobilnu aplikaciju: ' + t);
  return t;
}
function prikaziPristupniKljuc() { Logger.log(PropertiesService.getScriptProperties().getProperty('API_TOKEN')); }

/** Postavke projekta za aplikaciju (početak, trajanje, naziv). */
function zzPostavkeProjekta_() {
  var s = zpPostavke_();
  return { pocetak: Utilities.formatDate(pocetakProjekta_(), TZ, 'yyyy-MM-dd'), trajanje: Number(s.TRAJANJE_MJ) || 33, naziv: s.NAZIV_PROJEKTA || 'Zajedno za bolje sutra',
    tablica: SPREADSHEET_ID ? SpreadsheetApp.openById(SPREADSHEET_ID).getUrl() : '', mapa: korijen_().getUrl(), korisnik: Session.getEffectiveUser().getEmail() };
}
