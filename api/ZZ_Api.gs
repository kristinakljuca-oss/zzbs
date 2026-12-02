/**
 * ZAJEDNO ZA BOLJE SUTRA – API za mobilnu (offline) aplikaciju (logika iz aplikacije Zlatni puls)
 * ---------------------------------------------------------------------------
 * Mobilna aplikacija (GitHub Pages) šalje POST zahtjeve na URL ove web-aplikacije (…/exec):
 *   { token: '<pristupni ključ>', akcija: 'termini', args: [...] }
 * Odgovor: { ok: true, rez: ... }  ili  { ok: false, greska: '...' }
 *
 * Pristupni ključ: ispisuje ga funkcija  postavi  (ili  postaviPristupniKljuc ) – ključ
 * iz zapisnika (Izvršavanja → Zapisnik) upišite u aplikaciju na mobitelu (Postavke).
 *
 */

function doPost(e) {
  var out;
  try {
    var req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var tok = PropertiesService.getScriptProperties().getProperty('API_TOKEN');
    if (!SPREADSHEET_ID) throw new Error('API još nije postavljen – u Apps Scriptu pokrenite funkciju postavi.');
    if (!tok || String(req.token || '') !== tok) throw new Error('Neispravan pristupni ključ (Postavke → Pristupni ključ).');
    var fn = zpApiFunkcije_()[req.akcija];
    if (!fn) throw new Error('Nepoznata akcija: ' + req.akcija);
    out = { ok: true, rez: fn.apply(null, Array.isArray(req.args) ? req.args : []) };
  } catch (err) {
    out = { ok: false, greska: String(err && err.message ? err.message : err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/** Popis dopuštenih akcija (gradi se pri pozivu, kad su sve datoteke projekta učitane). */
function zpApiFunkcije_() {
  return {
    ping: function () { return { vrijeme: new Date().toISOString(), verzija: ZP_VERZIJA }; },
    // Provedba aktivnosti
    termini: apiTermini,
    aktivnosti: apiAktivnosti,
    otvoriTermin: apiOtvoriTermin,
    stanjeMape: apiStanjeMape,
    rezervirajNaziv: apiRezervirajNaziv,
    spremiDatoteku: zpSpremiDatoteku_,
    velikaStart: zpVelikaStart_,
    velikaDio: zpVelikaDio_,
    obrisi: apiObrisi,
    napomena: zpNapomena_,
    // Komunikacija i vidljivost
    vidljivostKategorije: zpVidKategorije_,
    vidljivostSpremi: zpVidSpremi_,
    vidljivostPregled: zpVidPregled_,
    vidljivostDovrsi: zpVidDovrsi_,
    vidljivostDatoteke: zpVidDatoteke_,
    kvZapisi: zpKvZapisi_,
    potpisnaZabiljezi: zpPotpisnaZabiljezi_,
    // Prijave na aktivnosti
    korisnici: zpKorisniciPopis_,
    prijaveMjeseca: zpPrijaveMjeseca_,
    dodajPrijave: zpDodajPrijave_,
    prijaveMjesecIzListe: zzPrijaveMjesecIzListe_,
    prijaviOsobu: zpPrijaviOsobu_,
    aktivnostiPrijave: zpAktivnostiPrijave_,
    // Pregled i hodogram
    pregled: zpPregled_,
    osobnaSpremi: zpOsobnaSpremi_,
    obrasciKorisnika: zpObrasciKorisnika_,
    ukloniPrijavu: zpUkloniPrijavu_,
    potpisneZaObradu: zpPotpisneZaObradu_,
    oznaciObradjeno: zpOznaciObradjeno_,
    ispisPrijavnica: zpIspisPrijavnica_,
    // Mjesečni kalendar aktivnosti (ZZ_Kalendar.gs)
    kalendarMjeseca: zzKalendarMjeseca_,
    kalendarSpremi: zzKalendarSpremi_,
    kalendarPdf: zzKalendarPdf_,
    postavkeProjekta: zzPostavkeProjekta_
  };
}

var ZP_VERZIJA = '2026-12-02 ZZBS';

// postaviPristupniKljuc: u ZZ_Postavljanje.gs

// ─── PREDAJA DATOTEKA s ponavljanjem bez duplikata (offline red) ─────────────
/** Kao apiSpremiDatoteku, ali s oznakom klijenta (cid) – ako je ista datoteka već stigla, ne sprema je ponovno. */
function zpSpremiDatoteku_(folderId, naziv, mime, b64, cid) {
  var c = CacheService.getScriptCache();
  if (cid) {
    var bilo = c.get('cid_' + cid);
    if (bilo) return JSON.parse(bilo);
    var postoji = zpNadjiPoCid_(folderId, cid);
    if (postoji) return postoji;
  }
  var blob = Utilities.newBlob(Utilities.base64Decode(b64), mime, naziv);
  var f = DriveApp.getFolderById(folderId).createFile(blob);
  if (cid) f.setDescription('zp-cid:' + cid);
  var rez = { id: f.getId(), naziv: f.getName(), url: f.getUrl() };
  if (cid) c.put('cid_' + cid, JSON.stringify(rez), 21600);
  return rez;
}

function zpNadjiPoCid_(folderId, cid) {
  try {
    var it = DriveApp.getFolderById(folderId).getFiles();
    while (it.hasNext()) {
      var f = it.next();
      if (f.getDescription() === 'zp-cid:' + cid) return { id: f.getId(), naziv: f.getName(), url: f.getUrl() };
    }
  } catch (e) {}
  return null;
}

/** Početak velike predaje; ako je ista datoteka (cid) već predana, vraća { gotovo:true }. */
function zpVelikaStart_(folderId, naziv, mime, velicina, cid) {
  if (cid) {
    var postoji = zpNadjiPoCid_(folderId, cid);
    if (postoji) return { gotovo: true, id: postoji.id, naziv: postoji.naziv };
  }
  var ses = apiVelikaStart(folderId, naziv, mime, velicina);
  if (cid) CacheService.getScriptCache().put('upcid_' + ses, cid, 21600);
  return { gotovo: false, sesija: ses };
}

function zpVelikaDio_(sesija, b64, start, ukupno) {
  var r = apiVelikaDio(sesija, b64, start, ukupno);
  if (r.gotovo) {
    var cid = CacheService.getScriptCache().get('upcid_' + sesija);
    if (cid) { try { DriveApp.getFileById(r.id).setDescription('zp-cid:' + cid); } catch (e) {} }
  }
  return r;
}

// ─── NAPOMENA / OBRAZLOŽENJE uz aktivnost (nije obavezno) ─────────────────────
/**
 * Izrađuje PDF „Napomena_<mapa>.pdf” na obrascu Zajedno za bolje sutra u mapi termina.
 * t = termin (kao iz apiTermini), tekst = obrazloženje, cid = oznaka klijenta.
 */
function zpNapomena_(t, tekst, cid) {
  tekst = String(tekst || '').trim();
  if (!tekst) throw new Error('Napomena je prazna.');
  var info = apiOtvoriTermin(t);
  var folder = DriveApp.getFolderById(info.folderId);
  if (cid) { var p = zpNadjiPoCid_(info.folderId, cid); if (p) return p; }
  var naziv = 'Napomena_' + info.nazivMape;
  var n = 1;
  while (folder.getFilesByName(naziv + (n > 1 ? '_' + n : '') + '.pdf').hasNext()) n++;
  naziv = naziv + (n > 1 ? '_' + n : '') + '.pdf';

  var d = parseYmd_(t.datum);
  var red = function (a, b) {
    return '<tr><td style="border:1px solid #999;padding:5px 7px;width:32%;background:#f1efe8;font-weight:bold;">' + zpEsc_(a) +
      '</td><td style="border:1px solid #999;padding:5px 7px;">' + zpEsc_(b) + '</td></tr>';
  };
  var h = [];
  h.push('<html><head><meta charset="utf-8"></head><body style="font-family:Arial,sans-serif;font-size:11pt;color:#111;">');
  h.push(zpZaglavljeHtml_());
  h.push('<div style="font-size:15pt;font-weight:bold;text-align:center;margin:14px 0 10px;color:#5B2A1A;">NAPOMENA / OBRAZLOŽENJE UZ PROVEDBU AKTIVNOSTI</div>');
  h.push('<table style="width:100%;border-collapse:collapse;font-size:10.5pt;">');
  h.push(red('Projekt', 'Zajedno za bolje sutra (SF.3.4.08.06.0096)'));
  h.push(red('Aktivnost', (t.sifra ? t.sifra + ' ' : '') + (t.aktivnost || '')));
  h.push(red('Datum i vrijeme', d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear() + '.' + (t.pocetak ? ' u ' + t.pocetak + (t.zavrsetak ? '–' + t.zavrsetak : '') : '')));
  h.push(red('Lokacija', (t.lokacija || '') + (t.mjesto ? ', ' + t.mjesto : '')));
  if (t.voditelj) h.push(red('Voditelj/ica prema planu', t.voditelj));
  h.push('</table>');
  h.push('<div style="font-weight:bold;margin:16px 0 6px;">Obrazloženje</div>');
  h.push('<div style="border:1px solid #999;padding:10px 12px;min-height:180px;white-space:pre-wrap;">' + zpEsc_(tekst).replace(/\n/g, '<br>') + '</div>');
  h.push('<table style="width:100%;margin-top:28px;font-size:10.5pt;"><tr>' +
    '<td style="width:50%;">Mjesto i datum: Zagreb, ' + Utilities.formatDate(new Date(), TZ, 'd.M.yyyy.') + '</td>' +
    '<td style="width:50%;text-align:center;">Koordinatorica projekta<br><br>_______________________________</td></tr></table>');
  h.push(zpPodnozjeHtml_());
  h.push('</body></html>');
  var pdf = Utilities.newBlob(h.join(''), 'text/html', 'n.html').getAs('application/pdf').setName(naziv);
  var f = folder.createFile(pdf);
  if (cid) f.setDescription('zp-cid:' + cid);
  return { id: f.getId(), naziv: f.getName(), url: f.getUrl() };
}

// ─── ZAJEDNIČKE POMOĆNE ──────────────────────────────────────────────────────
function zpEsc_(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function zpLogoSrc_() {
  return zpSlikaWeb_('logo.png', 'image/png');
}
function zpTrakaSrc_() {
  return zpSlikaWeb_('traka.png', 'image/png');
}
function zpMuhSrc_() {
  return zpSlikaWeb_('logo-muh.png', 'image/png');
}
/** Logotipi s objavljene aplikacije (GitHub Pages), spremljeni u pričuvnu memoriju. */
// Adresa objavljene aplikacije (GitHub Pages) – upisuje se u funkciji postavi (svojstvo WEB_ADRESA).
var ZP_WEB_ADRESA = PropertiesService.getScriptProperties().getProperty('WEB_ADRESA') || '';
function zpSlikaWeb_(naziv, mime) {
  var c = CacheService.getScriptCache(), k = 'img_' + naziv;
  var b = c.get(k);
  if (b) return b;
  if (!ZP_WEB_ADRESA) return '';
  try {
    var r = UrlFetchApp.fetch(ZP_WEB_ADRESA + naziv, { muteHttpExceptions: true });
    if (r.getResponseCode() !== 200) return '';
    b = 'data:' + mime + ';base64,' + Utilities.base64Encode(r.getContent());
    if (b.length < 95000) c.put(k, b, 21600);
    return b;
  } catch (e) { return ''; }
}

/** Zaglavlje obrasca Zajedno za bolje sutra (memorandum MUH). */
function zpZaglavljeHtml_() {
  return '<table style="width:100%;border-collapse:collapse;"><tr>' +
    '<td style="width:80px;vertical-align:middle;"><img src="' + zpMuhSrc_() + '" style="width:64px;height:64px;"></td>' +
    '<td style="vertical-align:middle;font-size:10pt;color:#5B2A1A;"><b style="font-size:13pt;">„Zajedno za bolje sutra”</b><br>SF.3.4.08.06.0096</td>' +
    '<td style="text-align:right;font-size:9pt;color:#333;vertical-align:middle;">MATICA UMIROVLJENIKA HRVATSKE<br>' +
    'Preradovićeva 33/3, 10000 Zagreb<br>zzbs@muh.hr · www.muh.hr</td>' +
    '<td style="width:120px;text-align:right;vertical-align:middle;"><img src="' + zpLogoSrc_() + '" style="width:110px;"></td>' +
    '</tr></table><div style="border-top:2px solid #C9A46A;margin:6px 0 4px;"></div>';
}

/** Podnožje s elementima vidljivosti (ESF+ i izjava o odricanju). */
function zpPodnozjeHtml_() {
  return '<div style="margin-top:22px;font-size:8pt;color:#333;font-style:italic;">„Izneseni stavovi i mišljenja samo su autorova i ne odražavaju nužno službena stajališta Europske unije ili Europske komisije. ' +
    'Ni Europska unija ni Europska komisija ne mogu se smatrati odgovornima za njih.”</div>' +
    '<div style="text-align:center;margin-top:8px;"><img src="' + zpTrakaSrc_() + '" style="width:520px;"></div>';
}

function zpDioNaziva_(s) {
  return String(s || '').trim().replace(/[\\\/:*?"<>|#%\[\]]+/g, '').replace(/\s+/g, '_').slice(0, 60) || 'X';
}
