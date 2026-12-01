/* Zajedno za bolje sutra (SF.3.4.08.06.0096) – konfiguracija projekta */
'use strict';
const ZZ = {
  VERZIJA: '2026-12-01a',
  PROJEKT: {
    naziv: 'Zajedno za bolje sutra',
    kod: 'SF.3.4.08.06.0096',
    prijavitelj: 'Matica umirovljenika Hrvatske',
    adresa: 'Preradovićeva 33/3, 10000 Zagreb',
    oib: '77667944125',
    email: 'zzbs@muh.hr',
    telefonPrijave: '099 605 8674',
    partner: 'Dom za starije osobe Dubrava – Zagreb',
    trajanjeMj: 33
  },

  /* Pastelne boje kalendara (12) – naziv i nešto tamniji rub */
  BOJE: [
    { k: 'plava',     bg: '#D6E6F8', rub: '#7FA7D6' },
    { k: 'zelena',    bg: '#D9F0DC', rub: '#7DBE88' },
    { k: 'breskva',   bg: '#FCE5CC', rub: '#E3A869' },
    { k: 'roza',      bg: '#F8DAE4', rub: '#D78AA5' },
    { k: 'lavanda',   bg: '#E7DEF6', rub: '#A48FD1' },
    { k: 'žuta',      bg: '#FFF4BF', rub: '#DCC254' },
    { k: 'tirkiz',    bg: '#D5F1EE', rub: '#6CC2B8' },
    { k: 'koralj',    bg: '#F9DCD3', rub: '#E08E78' },
    { k: 'pistacija', bg: '#E2EFCB', rub: '#9DBE63' },
    { k: 'bež',       bg: '#F2E6D8', rub: '#C8A882' },
    { k: 'perivinkl', bg: '#DCE3FB', rub: '#8A9BE0' },
    { k: 'siva',      bg: '#E9E9EC', rub: '#A3A3AD' }
  ],

  LOKACIJE: [
    { k: 'MUH', naziv: 'MUH, Preradovićeva 33/3, Zagreb', kratko: 'Preradovićeva 33/3' },
    { k: 'DUB', naziv: 'Dom za starije osobe Dubrava, Milovana Gavazzija 26, Zagreb', kratko: 'Dom Dubrava, M. Gavazzija 26' }
  ],

  /* Aktivnosti projekta – šifre prema potpisnim listama i PO-u.
     n1/n2 = naslovi na potpisnoj listi, redaka = broj redaka za potpis,
     grupa = pokazatelj u Pregledu */
  AKTIVNOSTI: [
    // A1 – edukacije OCD (7 izobrazbi)
    { s: 'A.1.1', naziv: 'Audio priče, podcasti i glazba', kratko: 'Audio priče', boja: 'lavanda', grupa: 'A1', redaka: 12,
      n1: 'POTPISNA LISTA', n2: 'AKTIVNOSTI EDUKACIJE ORGANIZACIJA CIVILNOGA DRUŠTVA ZA PROVEDBU PROGRAMA AKTIVNOG STARENJA: A.1.1. AUDIO PRIČE, PODCASTI I GLAZBA: UČENJE I ZABAVA ZA TREĆU ŽIVOTNU DOB' },
    { s: 'A.1.2', naziv: 'Umjetna inteligencija', kratko: 'Umjetna inteligencija', boja: 'lavanda', grupa: 'A1', redaka: 12,
      n1: 'POTPISNA LISTA', n2: 'AKTIVNOSTI EDUKACIJE ORGANIZACIJA CIVILNOGA DRUŠTVA ZA PROVEDBU PROGRAMA AKTIVNOG STARENJA: A.1.2. UMJETNA INTELIGENCIJA: PRATITELJ ZA DIGITALNI ŽIVOT STARIJIH OSOBA' },
    { s: 'A.1.3', naziv: 'Psihološko razumijevanje starenja', kratko: 'Psihologija starenja', boja: 'lavanda', grupa: 'A1', redaka: 12,
      n1: 'POTPISNA LISTA', n2: 'AKTIVNOSTI EDUKACIJE ORGANIZACIJA CIVILNOGA DRUŠTVA ZA PROVEDBU PROGRAMA AKTIVNOG STARENJA: A.1.3. PSIHOLOŠKO RAZUMIJEVANJE STARENJA – TEMELJ KVALITETNOG PRISTUPA' },
    { s: 'A.1.4', naziv: 'Komunikacija sa svrhom', kratko: 'Komunikacija sa svrhom', boja: 'lavanda', grupa: 'A1', redaka: 12,
      n1: 'POTPISNA LISTA', n2: 'AKTIVNOSTI EDUKACIJE ORGANIZACIJA CIVILNOGA DRUŠTVA ZA PROVEDBU PROGRAMA AKTIVNOG STARENJA: A.1.4. KOMUNIKACIJA SA SVRHOM: KAKO ČUTI I DA ME DRUGI ČUJU' },
    { s: 'A.1.5', naziv: 'Mentalna vitalnost i motivacija', kratko: 'Mentalna vitalnost', boja: 'lavanda', grupa: 'A1', redaka: 12,
      n1: 'POTPISNA LISTA', n2: 'AKTIVNOSTI EDUKACIJE ORGANIZACIJA CIVILNOGA DRUŠTVA ZA PROVEDBU PROGRAMA AKTIVNOG STARENJA: A.1.5. MENTALNA VITALNOST I MOTIVACIJA: KAKO OSNAŽITI STARIJE OSOBE „IZNUTRA“' },
    { s: 'A.1.6', naziv: 'Samoregulacija i briga o sebi za stručnjake', kratko: 'Samoregulacija', boja: 'lavanda', grupa: 'A1', redaka: 12,
      n1: 'POTPISNA LISTA', n2: 'AKTIVNOSTI EDUKACIJE ORGANIZACIJA CIVILNOGA DRUŠTVA ZA PROVEDBU PROGRAMA AKTIVNOG STARENJA: A.1.6. SAMOREGULACIJA I BRIGA O SEBI ZA STRUČNJAKE' },
    { s: 'A.1.7', naziv: 'Uključivanje horizontalnih pitanja u rad sa starijima', kratko: 'Horizontalna pitanja', boja: 'lavanda', grupa: 'A1', redaka: 12,
      n1: 'POTPISNA LISTA', n2: 'AKTIVNOSTI EDUKACIJE ORGANIZACIJA CIVILNOGA DRUŠTVA ZA PROVEDBU PROGRAMA AKTIVNOG STARENJA: A.1.7. UKLJUČIVANJE HORIZONTALNIH PITANJA U RAD SA STARIJIMA' },
    // A2.1 – informatička pismenost
    { s: 'A.2.1.A', naziv: 'Početni tečaj informatike', kratko: 'Informatika – osnovni', boja: 'plava', grupa: 'INF', redaka: 5, lok: 'MUH', voditelj: 'Ivana Bišćan',
      n1: 'POTPISNA LISTA ZA PROGRAM AKTIVNOG STARENJA', n2: 'A.2.1.A POČETNI TEČAJ INFORMATIKE' },
    { s: 'A.2.1.B', naziv: 'Napredni tečaj informatike', kratko: 'Informatika – napredni', boja: 'perivinkl', grupa: 'INF', redaka: 12, lok: 'MUH',
      n1: 'POTPISNA LISTA ZA PROGRAM AKTIVNOG STARENJA', n2: 'A.2.1.B NAPREDNI TEČAJ INFORMATIKE' },
    { s: 'A.2.1.C', naziv: 'Radionica korištenja pametnih uređaja', kratko: 'Pametni uređaji', boja: 'roza', grupa: 'INF', redaka: 5, lok: 'MUH',
      n1: 'POTPISNA LISTA ZA PROGRAM AKTIVNOG STARENJA', n2: 'A.2.1.C RADIONICE KORIŠTENJA PAMETNIH UREĐAJA' },
    // A2.2.1 – sport
    { s: 'A.2.2.1.A', naziv: 'Tečaj nordijskog hodanja', kratko: 'Nordijsko hodanje', boja: 'zelena', grupa: 'SPORT', redaka: 10, lok: 'MUH', voditelj: 'Snježana Grdanovski',
      n1: 'POTPISNA LISTA ZA PROGRAM AKTIVNOG STARENJA', n2: 'A.2.2.1.A TEČAJ NORDIJSKOG HODANJA' },
    { s: 'A.2.2.1.B', naziv: 'Sportsko-rekreativne radionice', kratko: 'Sportsko-rekreativne', boja: 'tirkiz', grupa: 'SPORT', redaka: 12, lok: 'DUB',
      n1: 'POTPISNA LISTA ZA PROGRAM AKTIVNOG STARENJA', n2: 'A.2.2.1.B SPORTSKO-REKREATIVNE RADIONICE' },
    { s: 'A.2.2.1.C', naziv: 'Grupne vježbe', kratko: 'Grupne vježbe', boja: 'pistacija', grupa: 'SPORT', redaka: 12, lok: 'DUB',
      n1: 'POTPISNA LISTA ZA PROGRAM AKTIVNOG STARENJA', n2: 'A.2.2.1.C GRUPNE VJEŽBE' },
    // A2.2.2 – izlet i kreativne
    { s: 'A.2.2.A', naziv: 'Jednodnevni izlet', kratko: 'Izlet', boja: 'koralj', grupa: 'KREA', redaka: 18,
      n1: 'POTPISNA LISTA ZA PROGRAM AKTIVNOG STARENJA', n2: 'A.2.2.A JEDNODNEVNI IZLET' },
    { s: 'A.2.2.B', naziv: 'Kreativne radionice', kratko: 'Kreativna radionica', boja: 'breskva', grupa: 'KREA', redaka: 12, lok: 'DUB',
      n1: 'POTPISNA LISTA ZA PROGRAM AKTIVNOG STARENJA', n2: 'A.2.2.B KREATIVNE RADIONICE' },
    // A2.2.3 – manifestacija
    { s: 'A.2.3', naziv: 'Javno-zdravstvena manifestacija', kratko: 'Zdravstvena manifestacija', boja: 'žuta', grupa: 'MANIF', redaka: 12,
      n1: 'POTPISNA LISTA ZA PROGRAM AKTIVNOG STARENJA', n2: 'A.2.3. JAVNO-ZDRAVSTVENA MANIFESTACIJA' },
    // A6, A7
    { s: 'A6', naziv: 'Individualno pravno savjetovanje', kratko: 'Pravno savjetovanje', boja: 'bež', grupa: 'A6', redaka: 1, lok: 'MUH',
      n1: 'POTPISNA LISTA ZA PROGRAM AKTIVNOG STARENJA', n2: 'INDIVIDUALNA STRUČNA (PRAVNA) SAVJETOVANJA ZA STARIJE OSOBE I/ILI UMIROVLJENIKE' },
    { s: 'A7', naziv: 'Info kutak', kratko: 'Info kutak', boja: 'siva', grupa: 'A7', redaka: 1, lok: 'MUH',
      n1: 'POTPISNA LISTA ZA PROGRAM AKTIVNOG STARENJA', n2: 'INFORMIRANJE STARIJIH OSOBA I/ILI UMIROVLJENIKA' },
    // Upravljanje
    { s: 'UP', naziv: 'Tjedni sastanak koordinatora', kratko: 'Sastanak koordinatora', boja: 'siva', grupa: 'UP', redaka: 5, web: false,
      n1: 'TJEDNI SASTANAK KOORDINATORA', n2: '' },
    { s: 'OST', naziv: 'Ostalo', kratko: 'Ostalo', boja: 'plava', grupa: 'OST', redaka: 12,
      n1: 'POTPISNA LISTA ZA PROGRAM AKTIVNOG STARENJA', n2: '' }
  ],

  /* Godišnji ciljevi iz izmijenjenog PO-a (po projektnoj godini) */
  CILJEVI: [
    { k: 'INF',   naziv: 'A2.1 Informatička pismenost (početni, napredni, pametni uređaji)', god: 190 },
    { k: 'SPORT', naziv: 'A2.2.1 Nordijsko hodanje, sportsko-rekreativne, grupne vježbe', god: 368 },
    { k: 'KREA',  naziv: 'A2.2.2 Kreativne radionice i jednodnevni izlet', god: 49 },
    { k: 'MANIF', naziv: 'A2.2.3 Javno-zdravstvene manifestacije', god: 4 },
    { k: 'A6',    naziv: 'A6 Individualna pravna savjetovanja', god: 135 },
    { k: 'A7',    naziv: 'A7 Informiranja putem info kutka', god: 135 },
    { k: 'A1',    naziv: 'A1 Edukacije zaposlenika/volontera MUH-a (ukupno 7 izobrazbi)', ukupno: 7 }
  ],
  CILJ_DETALJ: { 'A.2.1.A': 50, 'A.2.1.B': 50, 'A.2.1.C': 90, 'A.2.2.1.A': 112, 'A.2.2.1.B': 160, 'A.2.2.1.C': 96, 'A.2.2.A': 1, 'A.2.2.B': 48 },
  CILJ_OSOBA_GOD: 303,
  CILJ_OSOBA_UKUPNO: 909,

  VIDLJIVOST: [
    { k: 'ESF web objava',        god: 1 },
    { k: 'Jumbo plakat / city light', god: 3 },
    { k: 'Video',                 god: 12 },
    { k: 'Roll-up',               ukupno: 1 },
    { k: 'Plakat A2',             god: 50 },
    { k: 'PR članak (portal)',    god: 8 },
    { k: 'Objava u tisku',        god: 2 },
    { k: 'Letci',                 god: 5000, kolicina: true },
    { k: 'Društvene mreže' },
    { k: 'Ostalo' }
  ],
  ORGANIZACIJE: ['MUH', 'Dom Dubrava'],

  ZUPANIJE: ['Grad Zagreb', 'Zagrebačka', 'Krapinsko-zagorska', 'Sisačko-moslavačka', 'Karlovačka', 'Varaždinska', 'Koprivničko-križevačka', 'Bjelovarsko-bilogorska', 'Primorsko-goranska', 'Ličko-senjska', 'Virovitičko-podravska', 'Požeško-slavonska', 'Brodsko-posavska', 'Zadarska', 'Osječko-baranjska', 'Šibensko-kninska', 'Vukovarsko-srijemska', 'Splitsko-dalmatinska', 'Istarska', 'Dubrovačko-neretvanska', 'Međimurska'],

  MJESECI: ['siječanj', 'veljača', 'ožujak', 'travanj', 'svibanj', 'lipanj', 'srpanj', 'kolovoz', 'rujan', 'listopad', 'studeni', 'prosinac'],
  MJESECI_G: ['siječnja', 'veljače', 'ožujka', 'travnja', 'svibnja', 'lipnja', 'srpnja', 'kolovoza', 'rujna', 'listopada', 'studenoga', 'prosinca'],
  DANI: ['Ponedjeljak', 'Utorak', 'Srijeda', 'Četvrtak', 'Petak', 'Subota', 'Nedjelja'],
  DANI_K: ['Pon', 'Uto', 'Sri', 'Čet', 'Pet', 'Sub', 'Ned'],

  DISCLAIMER: 'Projekt sufinancira Europska unija iz Europskog socijalnog fonda plus. Izneseni stavovi i mišljenja samo su autorova i ne odražavaju nužno službena stajališta Europske unije ili Europske komisije. Ni Europska unija niti Europska komisija ne mogu se smatrati odgovornima za njih.'
};

ZZ.akt = function (s) { return ZZ.AKTIVNOSTI.find(a => a.s === s) || ZZ.AKTIVNOSTI[ZZ.AKTIVNOSTI.length - 1]; };
ZZ.boja = function (k) { return ZZ.BOJE.find(b => b.k === k) || ZZ.BOJE[0]; };
ZZ.lok = function (k) { return ZZ.LOKACIJE.find(l => l.k === k); };
