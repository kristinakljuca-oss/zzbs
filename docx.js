/* Izrada dokumenata: Word (.docx iz predložaka), Excel (.xlsx), Word za kalendar (.doc MHTML), PDF iz skenova */
'use strict';
const DOC = (() => {
  const cache = {};
  async function predlozak(ime) {
    if (!cache[ime]) cache[ime] = await (await fetch('predlosci/' + ime)).arrayBuffer();
    return cache[ime];
  }
  const xesc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  /* Popuni {{POLJA}} u svim XML dijelovima; opcija redovi: dupliciraj redak tablice s {{RB}} */
  async function popuni(ime, polja, opc) {
    opc = opc || {};
    const zip = await JSZip.loadAsync(await predlozak(ime));
    const dijelovi = Object.keys(zip.files).filter(n => /^word\/(document|header\d*|footer\d*)\.xml$/.test(n));
    for (const n of dijelovi) {
      let x = await zip.file(n).async('string');
      if (opc.redovi && x.includes('{{RB}}')) {
        const i = x.indexOf('{{RB}}');
        const a = Math.max(x.lastIndexOf('<w:tr ', i), x.lastIndexOf('<w:tr>', i));
        const b = x.indexOf('</w:tr>', i) + 7;
        const red = x.slice(a, b);
        let novi = ''; for (let r = 1; r <= opc.redovi; r++) novi += red.replace('{{RB}}', String(r));
        x = x.slice(0, a) + novi + x.slice(b);
      }
      x = x.replace(/\{\{([A-Z0-9_]+)\}\}/g, (m, k) => (k in polja ? xesc(polja[k]) : ''));
      zip.file(n, x);
    }
    // metapodaci: zadnja izmjena
    const core = zip.file('docProps/core.xml');
    if (core) {
      let c = await core.async('string'); const t = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
      c = c.replace(/<dcterms:modified[^>]*>[^<]*<\/dcterms:modified>/, `<dcterms:modified xsi:type="dcterms:W3CDTF">${t}</dcterms:modified>`);
      if (opc.autor) c = c.replace(/<cp:lastModifiedBy>[^<]*<\/cp:lastModifiedBy>/, `<cp:lastModifiedBy>${xesc(opc.autor)}</cp:lastModifiedBy>`);
      zip.file('docProps/core.xml', c);
    }
    return zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', compression: 'DEFLATE' });
  }

  /* ---- Potpisna lista za termin ---- */
  function poljaPotpisne(e) {
    const a = ZZ.akt(e.sifra);
    let n2 = a.n2;
    if (!n2 || a.s === 'OST') n2 = (e.naziv || a.naziv).toUpperCase();
    // ako naziv termina sadrži podnaslov (npr. „Disanje – grupne vježbe“), dodaj ga
    // podnaslov samo s riječima kojih nema u nazivu aktivnosti (npr. „Disanje“ uz GRUPNE VJEŽBE)
    const norm = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const poznato = norm(n2 + ' ' + a.naziv + ' ' + a.kratko);
    const pod = (a.s === 'OST' || !e.naziv) ? '' : e.naziv.split(/\s+[–-]\s+|:\s+/).filter(dio => {
      const rijeci = norm(dio).split(/[^a-z0-9]+/).filter(w => w.length > 2);
      return rijeci.length && !rijeci.every(w => poznato.includes(w.slice(0, Math.min(6, w.length - 1))));
    }).join(' – ');
    const crta = '___________________________________________';
    return {
      NASLOV1: a.n1, NASLOV2: n2 + (pod ? ' – ' + pod.toUpperCase() : ''),
      DATUM: e.datum ? U.hr2(e.datum) : crta,
      MJESTO: e.lokacija || crta,
      TRAJANJE: U.trajanje(e) || crta,
      PROVODITELJ: e.voditelj || crta
    };
  }
  function imePotpisne(e) {
    const a = ZZ.akt(e.sifra);
    return `${e.datum}_${(e.od || '').replace(':', '')}_${a.s}_Potpisna_lista_${U.slug(e.naziv || a.kratko)}.docx`;
  }
  async function potpisnaLista(e) {
    const a = ZZ.akt(e.sifra);
    return popuni('PotpisnaLista.docx', poljaPotpisne(e), { redovi: +e.redaka || a.redaka || 12 });
  }
  async function potpisneZip(termini, imeZip) {
    const zip = new JSZip();
    for (const e of termini) zip.file(imePotpisne(e), await potpisnaLista(e));
    return zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  }

  /* ---- Obrasci korisnika: O1, O2, Suglasnost ---- */
  function znamenke(s, n) { const d = String(s || '').replace(/\D/g, ''); const o = {}; for (let i = 0; i < n; i++) o[i] = d[i] || ''; return o; }
  async function obrasciKorisnika(k, autor) {
    const oib = znamenke(k.oib, 11);
    const dr = k.datumRodjenja ? k.datumRodjenja.split('-') : null; // yyyy-mm-dd
    const dz = dr ? znamenke(dr[2] + dr[1] + dr[0], 8) : znamenke('', 8);
    const du = k.datumUlaska ? U.hr2(k.datumUlaska) : '';
    const p1 = { IME: k.ime, PREZIME: k.prezime, SPOL: k.spol || '', ADRESA: k.adresa || '', NASELJE: k.naselje || '', ZUP: k.zupanija || '', EMAIL: k.email || '', TEL: k.telefon || '', DU: du, DU2: du };
    for (let i = 0; i < 11; i++) p1['B' + (i + 1)] = oib[i];
    for (let i = 0; i < 8; i++) p1['D' + (i + 1)] = dz[i];
    const p2 = { IME: k.ime, PREZIME: k.prezime }; for (let i = 0; i < 11; i++) p2['O' + (i + 1)] = oib[i];
    const p3 = { IMEPREZ: `${k.ime} ${k.prezime}`, OIB: k.oib || '', DU: du };
    return {
      o1: await popuni('O1.docx', p1, { autor }),
      o2: await popuni('O2.docx', p2, { autor }),
      sug: await popuni('Suglasnost.docx', p3, { autor })
    };
  }

  /* ---- Excel (.xlsx) – minimalni zapisivač s bojama ispune ---- */
  function col(n) { let s = ''; n++; while (n) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }
  /* listovi: [{ime, redovi:[[{v, fill, b, wrap}|string]], sirine:[..], zaglavlje: brojRedaka}] */
  async function xlsx(listovi) {
    const fills = ['none', 'gray125']; const fillIdx = {};
    const xfs = []; const xfIdx = {};
    function xf(c) {
      const f = c.fill ? (fillIdx[c.fill] ??= (fills.push(c.fill), fills.length - 1)) : 0;
      const key = f + '|' + (c.b ? 1 : 0) + '|' + (c.wrap ? 1 : 0);
      if (!(key in xfIdx)) { xfs.push({ f, b: c.b ? 1 : 0, w: c.wrap ? 1 : 0 }); xfIdx[key] = xfs.length; }
      return xfIdx[key];
    }
    const sheets = listovi.map(l => {
      let rows = '';
      l.redovi.forEach((r, ri) => {
        let cells = '';
        r.forEach((c, ci) => {
          if (c == null || c === '') return;
          if (typeof c !== 'object') c = { v: c };
          const s = xf(c); const ref = col(ci) + (ri + 1);
          if (typeof c.v === 'number') cells += `<c r="${ref}" s="${s}"><v>${c.v}</v></c>`;
          else cells += `<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${xesc(c.v)}</t></is></c>`;
        });
        const h = l.visine && l.visine[ri] ? ` ht="${l.visine[ri]}" customHeight="1"` : '';
        rows += `<row r="${ri + 1}"${h}>${cells}</row>`;
      });
      const cols = (l.sirine || []).map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('');
      const pane = l.zamrzni ? `<sheetViews><sheetView workbookViewId="0"><pane ySplit="${l.zamrzni}" topLeftCell="A${l.zamrzni + 1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>` : '';
      const orient = l.polozeno ? '<pageSetup orientation="landscape" paperSize="9" fitToWidth="1" fitToHeight="0"/>' : '';
      const fit = l.polozeno ? '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>' : '';
      return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">${fit}${pane}${cols ? '<cols>' + cols + '</cols>' : ''}<sheetData>${rows}</sheetData>${(l.spoji || []).length ? '<mergeCells>' + l.spoji.map(m => `<mergeCell ref="${m}"/>`).join('') + '</mergeCells>' : ''}<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/>${orient}</worksheet>`;
    });
    const fillXml = fills.map(f => f === 'none' || f === 'gray125' ? `<fill><patternFill patternType="${f}"/></fill>` : `<fill><patternFill patternType="solid"><fgColor rgb="FF${f.replace('#', '').toUpperCase()}"/><bgColor indexed="64"/></patternFill></fill>`).join('');
    const xfXml = '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' + xfs.map(x => `<xf numFmtId="0" fontId="${x.b}" fillId="${x.f}" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="top"${x.w ? ' wrapText="1"' : ''}/></xf>`).join('');
    const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="10"/><name val="Calibri"/></font><font><b/><sz val="10"/><name val="Calibri"/></font></fonts><fills count="${fills.length}">${fillXml}</fills><borders count="2"><border/><border><left style="thin"><color rgb="FFD9CFC1"/></left><right style="thin"><color rgb="FFD9CFC1"/></right><top style="thin"><color rgb="FFD9CFC1"/></top><bottom style="thin"><color rgb="FFD9CFC1"/></bottom></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${xfs.length + 1}">${xfXml}</cellXfs></styleSheet>`;
    const z = new JSZip();
    z.file('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>`);
    z.file('_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/></Relationships>`);
    const t = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
    z.file('docProps/core.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:creator>${xesc(P.post.ime || ZZ.PROJEKT.prijavitelj)}</dc:creator><cp:lastModifiedBy>${xesc(P.post.ime || ZZ.PROJEKT.prijavitelj)}</cp:lastModifiedBy><dcterms:created xsi:type="dcterms:W3CDTF">${t}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${t}</dcterms:modified></cp:coreProperties>`);
    z.file('docProps/app.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>Microsoft Excel</Application></Properties>`);
    z.file('xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${listovi.map((l, i) => `<sheet name="${xesc(l.ime).slice(0, 31)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`);
    z.file('xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
    z.file('xl/styles.xml', styles);
    sheets.forEach((s, i) => z.file(`xl/worksheets/sheet${i + 1}.xml`, s));
    return z.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', compression: 'DEFLATE' });
  }

  /* ---- Word (.doc) iz HTML-a sa slikama (MHTML) – za kalendar ---- */
  async function wordMhtml(html, slike) { // slike: {ime: url}
    const gr = '----=_ZZBS_' + Date.now();
    let dijelovi = '';
    for (const [ime, url] of Object.entries(slike || {})) {
      const blob = await (await fetch(url)).blob(); const b64 = (await U.b64(blob)).replace(/.{76}/g, '$&\r\n');
      dijelovi += `\r\n--${gr}\r\nContent-Location: file:///C:/zzbs/${ime}\r\nContent-Transfer-Encoding: base64\r\nContent-Type: ${blob.type || 'image/png'}\r\n\r\n${b64}\r\n`;
      html = html.split(`src="${url}"`).join(`src="file:///C:/zzbs/${ime}"`);
    }
    const qp = html.replace(/=/g, '=3D');
    const out = `MIME-Version: 1.0\r\nContent-Type: multipart/related; boundary="${gr}"\r\n\r\n--${gr}\r\nContent-Location: file:///C:/zzbs/kalendar.htm\r\nContent-Transfer-Encoding: quoted-printable\r\nContent-Type: text/html; charset="utf-8"\r\n\r\n${qp}\r\n${dijelovi}\r\n--${gr}--\r\n`;
    return new Blob([out], { type: 'application/msword' });
  }

  /* ---- PDF iz slika (skenovi potpisnih lista) ---- */
  async function slikeUPdf(datoteke) {
    const stranice = [];
    for (const f of datoteke) {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(f); });
      const max = 2200; const s = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      const jb = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.85));
      stranice.push({ w: c.width, h: c.height, data: new Uint8Array(await jb.arrayBuffer()) });
    }
    const enc = new TextEncoder(); const dijelovi = []; const off = []; let len = 0;
    const push = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; dijelovi.push(b); len += b.length; };
    const obj = (n, body) => { off[n] = len; push(`${n} 0 obj\n`); body(); push('\nendobj\n'); };
    push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    const N = stranice.length; const kids = []; for (let i = 0; i < N; i++) kids.push(`${3 + i * 3} 0 R`);
    obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>'));
    obj(2, () => push(`<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${N} >>`));
    stranice.forEach((p, i) => {
      const A4w = 595.28, A4h = 841.89; const land = p.w > p.h; const PW = land ? A4h : A4w, PH = land ? A4w : A4h;
      const sc = Math.min(PW / p.w, PH / p.h); const w = p.w * sc, h = p.h * sc; const x = (PW - w) / 2, y = (PH - h) / 2;
      const n = 3 + i * 3; const cs = `q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm /Im0 Do Q`;
      obj(n, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW.toFixed(2)} ${PH.toFixed(2)}] /Resources << /XObject << /Im0 ${n + 2} 0 R >> >> /Contents ${n + 1} 0 R >>`));
      obj(n + 1, () => push(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`));
      obj(n + 2, () => { push(`<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.data.length} >>\nstream\n`); push(p.data); push('\nendstream'); });
    });
    const xref = len; const tot = 3 + N * 3;
    let x = `xref\n0 ${tot}\n0000000000 65535 f \n`; for (let i = 1; i < tot; i++) x += String(off[i]).padStart(10, '0') + ' 00000 n \n';
    push(x + `trailer\n<< /Size ${tot} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
    return new Blob(dijelovi, { type: 'application/pdf' });
  }

  /* smanji fotografiju prije slanja */
  async function smanjiSliku(f, max = 2000, q = 0.85) {
    if (!/^image\/(jpeg|png|webp|heic)/.test(f.type)) return f;
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(f); });
      const s = Math.min(1, max / Math.max(img.width, img.height)); if (s === 1 && f.size < 1.5e6) return f;
      const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      return await new Promise(r => c.toBlob(r, 'image/jpeg', q));
    } catch (e) { return f; }
  }

  return { popuni, potpisnaLista, potpisneZip, imePotpisne, poljaPotpisne, obrasciKorisnika, xlsx, wordMhtml, slikeUPdf, smanjiSliku };
})();
