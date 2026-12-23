/*
 * Customer success dashboard: logica en weergave.
 * Twee schermen, gekozen via de hash in de url:
 *   #/                          klantoverzicht
 *   #/locatie/<klantId>/<nr>    locatiedashboard (nr = positie van de locatie bij de klant, vanaf 0)
 * Geen framework en geen build: alles wordt als HTML-tekst opgebouwd en in #app gezet.
 * De regels voor de health score staan in docs/specificatie.md. Verander je ze hier, verander ze daar ook.
 */
(function () {
  'use strict';

  var DATA = window.CS_DATA;
  var DREMPEL = DATA.drempels;
  // Maandrapport (pdf) per klant. In het prototype is dit één voorbeeldrapport met verzonnen cijfers.
  var RAPPORT_PDF = 'assets/voorbeeldrapport.pdf';
  var app = document.getElementById('app');

  /* ---------- Toestand (alleen in het geheugen) ---------- */
  var state = {
    filter: '',                 // '', 'rood', 'oranje', 'groen' of 'geen'
    zoek: '',
    open: { groenrijk: true },  // welke klanten zijn opengeklapt
    tab: 'batterij',            // tabblad op een Charge-locatie: 'batterij' of 'laden'
    charge: false,              // lijst beperken tot klanten met minstens één Charge-locatie
    rapport: {},                // vinkje maandrapport per klant
    maand: null,                // gekozen maand op het locatiedashboard (index in maandcijfers)
    klap: null                  // { id, open } van de klant die net is in- of uitgeklapt, voor de animatie
  };
  DATA.klanten.forEach(function (k) { state.rapport[k.id] = !!k.rapportGehad; });

  /* ---------- Hulpjes ---------- */
  var MAANDNAAM = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  function maandNaam(ym) { return MAANDNAAM[Number(ym.slice(5, 7)) - 1]; }
  function maandKort(ym) { var n = maandNaam(ym); return n.charAt(0).toUpperCase() + n.slice(1, 3); }
  function getal(x, dec) { return Number(x).toLocaleString('nl-NL', { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 }); }
  function euro(x) { return '€ ' + getal(x); }
  function euroKwh(x) { return '€\u00a0' + getal(x, 3); }
  var SITUATIE = { 'eigen-vloot': 'eigen vloot', derden: 'laden voor derden', exploitatie: 'laadplein als exploitatie', bestaand: 'bestaande laadlocatie' };
  var ROL = { verschuiver: 'verschuiver', buffer: 'buffer' };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function icon(paths, cls) { return '<svg class="icon ' + (cls || '') + '" aria-hidden="true" viewBox="0 0 24 24">' + paths + '</svg>'; }
  var ICON = {
    chevronRechts: '<path d="m9 18 6-6-6-6"/>',
    chevronLinks: '<path d="m15 18-6-6 6-6"/>',
    pijl: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    zoek: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    rapport: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>'
  };
  var SCORE_NAAM = { rood: 'Rood', oranje: 'Oranje', groen: 'Groen', geen: 'Geen data' };
  var RANG = { rood: 3, oranje: 2, groen: 1, geen: 0 };
  function chip(s) { return '<span class="chip chip--' + s + '"><span class="dot dot--' + s + '"></span>' + SCORE_NAAM[s] + '</span>'; }

  /* ---------- Regels (zie docs/specificatie.md, sectie 3) ---------- */
  function laatste(loc) { return loc.maandcijfers.length ? loc.maandcijfers[loc.maandcijfers.length - 1] : null; }
  function prestatie(m) { return m && m.verwachting ? Math.round(m.opbrengst / m.verwachting * 100) : null; }

  // Health score van een locatie: prestatie (laatste volledige maand) en tickets (laatste 6 maanden).
  function locatieScore(loc) {
    var p = prestatie(laatste(loc));
    if (p === null) return 'geen';
    var pAf = p < DREMPEL.prestatie, tAf = loc.tickets6m >= DREMPEL.tickets;
    return pAf && tAf ? 'rood' : (pAf || tAf ? 'oranje' : 'groen');
  }

  // Klant: slechtste locatie; prestatie = som opbrengst / som verwachting; tickets opgeteld.
  function klantCijfers(k) {
    var s = 'geen', opbr = 0, verw = 0, t = 0;
    k.locaties.forEach(function (l) {
      var ls = locatieScore(l), m = laatste(l);
      if (RANG[ls] > RANG[s]) s = ls;
      if (m) { opbr += m.opbrengst; verw += m.verwachting; }
      t += l.tickets6m;
    });
    return { score: s, prestatie: verw ? Math.round(opbr / verw * 100) : null, tickets: t };
  }

  function balk(p, slecht) {
    var w = p === null ? 0 : Math.round(Math.min(p, 120) / 1.2);
    var d = Math.round(DREMPEL.prestatie / 1.2);
    return '<span class="bar"><span class="bar__fill' + (slecht ? ' bar__fill--slecht' : '') + '" style="width:' + w + '%"></span>' +
      '<span class="bar__drempel" style="left:' + d + '%"></span></span>';
  }

  /* ---------- Scherm 1: klantoverzicht ---------- */
  function renderOverzicht() {
    var peil = maandNaam(DATA.peilmaand);
    app.innerHTML =
      '<div class="page-head">' +
        '<div class="page-head__text">' +
          '<h1>Health score per klant</h1>' +
          '<span class="subline">Prestatie over ' + peil + ' en tickets over de laatste ' + DREMPEL.ticketPeriodeMaanden + ' maanden</span>' +
        '</div>' +
        '<label class="search">' + icon(ICON.zoek, 'icon--sm') +
          '<span class="visually-hidden">Zoek klant of locatie</span>' +
          '<input type="search" id="zoek" placeholder="Zoek klant of locatie" value="' + esc(state.zoek) + '">' +
        '</label>' +
      '</div>' +
      '<section aria-label="Health scores"><div class="tiles" id="tegels"></div></section>' +
      '<div class="legend"><p><strong>Groen</strong>: prestatie en tickets op koers. <strong>Oranje</strong>: één wijkt af. <strong>Rood</strong>: beide wijken af. ' +
        'De klant krijgt de score van zijn slechtste locatie. Klik op een tegel om te filteren.</p>' +
        '<p class="note">Afwijking is prestatie onder ' + DREMPEL.prestatie + '% van de businesscase, of ' + DREMPEL.tickets + ' of meer tickets in ' + DREMPEL.ticketPeriodeMaanden + ' maanden. ' +
        'Het streepje op de balk is de drempel van ' + DREMPEL.prestatie + '%.</p></div>' +
      '<section aria-labelledby="lijst" id="lijstsectie"></section>';
    renderLijst();
  }

  function renderLijst() {
    var q = state.zoek.trim().toLowerCase();
    var alle = DATA.klanten.map(function (k) {
      var c = klantCijfers(k);
      var kMatch = !q || k.naam.toLowerCase().indexOf(q) >= 0;
      var lMatch = !!q && k.locaties.some(function (l) { return l.naam.toLowerCase().indexOf(q) >= 0; });
      var metCharge = k.locaties.some(function (l) { return l.laden; });
      return { k: k, c: c, zichtbaar: (kMatch || lMatch) && (!state.charge || metCharge), viaLocatie: !kMatch && lMatch };
    });

    // Tegels
    var TEGELS = [
      ['rood', 'Slechtste locatie rood'], ['oranje', 'Slechtste locatie oranje'],
      ['groen', 'Alle locaties op koers'], ['geen', 'Geen enkele locatie met data']
    ];
    document.getElementById('tegels').innerHTML = TEGELS.map(function (t) {
      var n = alle.filter(function (a) { return a.c.score === t[0]; }).length;
      return '<button type="button" class="tile tile--' + t[0] + '" data-actie="filter" data-waarde="' + t[0] + '" aria-pressed="' + (state.filter === t[0]) + '">' +
        '<span class="tile__label"><span class="dot dot--' + t[0] + '"></span>' + SCORE_NAAM[t[0]] + '</span>' +
        '<span class="tile__n">' + n + '</span><span class="tile__sub">' + t[1] + '</span></button>';
    }).join('');

    // Lijst
    var lijst = alle.filter(function (a) { return a.zichtbaar && (!state.filter || a.c.score === state.filter); });
    lijst.sort(function (a, b) {
      return (RANG[b.c.score] - RANG[a.c.score]) || ((a.c.prestatie === null ? 999 : a.c.prestatie) - (b.c.prestatie === null ? 999 : b.c.prestatie));
    });
    var gehad = DATA.klanten.filter(function (k) { return state.rapport[k.id]; }).length;
    var allesOpen = DATA.klanten.every(function (k) { return state.open[k.id]; });
    var label = state.filter ? SCORE_NAAM[state.filter] + ' (' + lijst.length + ')' : lijst.length + ' van ' + DATA.klanten.length;
    var nCharge = DATA.klanten.filter(function (k) { return k.locaties.some(function (l) { return l.laden; }); }).length;

    var rijen = lijst.map(function (a) {
      var k = a.k, c = a.c, open = !!state.open[k.id] || a.viaLocatie;
      var n = k.locaties.length;
      var html =
        '<tr class="row-klant">' +
          '<th scope="row"><button type="button" class="klant-btn" data-actie="klap" data-klant="' + k.id + '" aria-expanded="' + (state.klap && state.klap.id === k.id ? !state.klap.open : open) + '">' +
            icon(ICON.chevronRechts) + '<span>' + esc(k.naam) + '<small>' + n + (n === 1 ? ' locatie' : ' locaties') + (k.locaties.some(function (l) { return l.laden; }) ? ', met Charge' : '') + '</small></span></button></th>' +
          '<td>' + chip(c.score) + '</td>' +
          '<td><div class="perf"><span class="perf__val">' + (c.prestatie === null ? 'Geen data' : c.prestatie + '%') + '</span>' + balk(c.prestatie, false) + '</div></td>' +
          '<td>' + c.tickets + '</td>' +
          '<td><label class="check"><input type="checkbox" data-actie="rapport" data-klant="' + k.id + '"' + (state.rapport[k.id] ? ' checked' : '') + '>' +
            '<span>' + (state.rapport[k.id] ? 'Ja' : 'Nog niet') + '</span></label></td>' +
          '<td><a class="knop knop--klein" href="' + RAPPORT_PDF + '" target="_blank" rel="noopener" aria-label="Bekijk rapport van ' + esc(k.naam) + '">' + icon(ICON.rapport, 'icon--sm') + 'Bekijk rapport</a></td>' +
        '</tr>';
      if (open) {
        html += k.locaties.map(function (l, i) {
          var p = prestatie(laatste(l)), pAf = p !== null && p < DREMPEL.prestatie, tAf = l.tickets6m >= DREMPEL.tickets;
          var href = '#/locatie/' + k.id + '/' + i;
          return '<tr class="row-locatie' + (state.klap && state.klap.id === k.id && state.klap.open ? ' row-locatie--in' : '') + '" style="--i:' + i + '">' +
            '<th scope="row"><a class="loc-btn" href="' + href + '">' + icon(ICON.pin, 'icon--sm') + esc(l.naam) + (l.laden ? ' <span class="tag">Charge</span>' : '') + '</a></th>' +
            '<td>' + chip(locatieScore(l)) + '</td>' +
            '<td><div class="perf"><span class="perf__val' + (pAf ? ' slecht' : '') + '">' + (p === null ? 'Geen data' : p + '%') + '</span>' + balk(p, pAf) + '</div></td>' +
            '<td><span' + (tAf ? ' class="slecht"' : '') + '>' + l.tickets6m + '</span></td>' +
            '<td><a class="bekijk-btn" href="' + href + '" aria-label="Bekijk locatie ' + esc(l.naam) + '">Bekijk' + icon(ICON.pijl, 'icon--sm') + '</a></td><td></td>' +
          '</tr>';
        }).join('');
      }
      return html;
    }).join('');

    document.getElementById('lijstsectie').innerHTML =
      '<div class="list-head">' +
        '<h2 id="lijst">Klanten <span class="muted">' + label + '</span></h2>' +
        '<div class="list-head__tools">' +
          '<span style="display:inline-flex;align-items:center;gap:8px">' + icon(ICON.rapport, 'icon--sm') + 'Maandrapport ' + DATA.rapportMaand + ': <strong>' + gehad + ' van ' + DATA.klanten.length + ' gehad</strong></span>' +
          '<button type="button" class="linkbtn" data-actie="charge" aria-pressed="' + state.charge + '">' + (state.charge ? 'Alle klanten tonen' : 'Alleen klanten met Charge (' + nCharge + ')') + '</button>' +
          '<button type="button" class="linkbtn" data-actie="alles">' + (allesOpen ? 'Alles inklappen' : 'Alles uitklappen') + '</button>' +
          (state.filter || q || state.charge ? '<button type="button" class="linkbtn" data-actie="wis">Filter wissen</button>' : '') +
        '</div>' +
      '</div>' +
      '<div class="table-wrap"><table class="t">' +
        '<thead><tr><th scope="col" style="width:28%">Klant</th><th scope="col" style="width:14%">Health score</th>' +
        '<th scope="col" style="width:20%">Prestatie t.o.v. businesscase</th><th scope="col" style="width:10%">Tickets 6 mnd</th>' +
        '<th scope="col" style="width:14%">Rapport gehad</th><th scope="col" style="width:12%">Rapport</th></tr></thead>' +
        '<tbody>' + (rijen || '<tr><td colspan="6">Geen klanten gevonden.</td></tr>') + '</tbody>' +
      '</table></div>' +
      '<p class="note">Klik op een klant voor de locaties, en op een locatie voor het locatiedashboard. Op de klantregel: prestatie over alle locaties samen, tickets opgeteld. ' +
      'Een afwijkende waarde op een locatie staat in rood. Locaties met laadinfra van Friday Charge hebben het label Charge. Het vinkje zet de CSM als het maandrapport de deur uit is.</p>';

    // Chevron draait van de oude naar de nieuwe stand: eerst renderen in de oude stand, dan omzetten.
    if (state.klap) {
      var knop = document.querySelector('[data-actie="klap"][data-klant="' + state.klap.id + '"]');
      if (knop) { void knop.offsetWidth; knop.setAttribute('aria-expanded', String(state.klap.open)); }
      state.klap = null;
    }
  }

  // De lijst wordt steeds opnieuw opgebouwd. Zet de focus daarna terug op hetzelfde element,
  // anders raakt wie met het toetsenbord werkt de plek kwijt.
  function metFocus(fn) {
    var a = document.activeElement, sel = null;
    if (a && a !== document.body && app.contains(a) && a.getAttribute('data-actie')) {
      sel = '[data-actie="' + a.getAttribute('data-actie') + '"]';
      ['data-klant', 'data-waarde'].forEach(function (n) { if (a.hasAttribute(n)) sel += '[' + n + '="' + a.getAttribute(n) + '"]'; });
    }
    fn();
    var nieuw = sel && document.querySelector(sel);
    if (nieuw) nieuw.focus({ preventScroll: true });
  }

  /* ---------- Scherm 2: locatiedashboard ---------- */
  function maandKeuze(M) {
    if (!M.length) return '';
    return '<label class="month-select">Maand<select id="maand">' + M.map(function (m, i) { return i; }).reverse().map(function (i) {
      var n = maandNaam(M[i].maand); return '<option value="' + i + '"' + (i === state.maand ? ' selected' : '') + '>' + n.charAt(0).toUpperCase() + n.slice(1) + ' ' + M[i].maand.slice(0, 4) + '</option>';
    }).join('') + '</select></label>';
  }

  function renderLocatie(klantId, nr) {
    var k = DATA.klanten.filter(function (x) { return x.id === klantId; })[0];
    var l = k && k.locaties[nr];
    if (!l) { location.hash = '#/'; return; }
    var M = l.maandcijfers, s = locatieScore(l);
    var pNu = prestatie(laatste(l));
    if (state.maand === null || state.maand < 0 || state.maand >= M.length) state.maand = M.length - 1;

    var kop =
      '<nav class="crumbs" aria-label="Kruimelpad"><a class="back-btn" href="#/">' + icon(ICON.chevronLinks, 'icon--sm') + 'Terug naar klanten</a>' +
        '<span>' + esc(k.naam) + '</span></nav>' +
      '<div class="page-head"><div class="page-head__text">' +
        '<h1>' + esc(l.naam) + '</h1>' +
        '<div class="score-line">' + chip(s) + '<span>' +
          (pNu === null ? 'Health score ' + maandNaam(DATA.peilmaand) + ': geen data'
            : 'Health score ' + maandNaam(DATA.peilmaand) + ': prestatie ' + pNu + '%, ' + l.tickets6m + (l.tickets6m === 1 ? ' ticket' : ' tickets') + ' in ' + DREMPEL.ticketPeriodeMaanden + ' maanden') +
        '</span></div>' +
        (l.laden ? '<span class="subline">Friday Charge, ' + SITUATIE[l.laden.situatie] + '. ' + l.laden.laadpunten + ' laadpunten. De batterij werkt als ' + ROL[l.laden.rol] + '.</span>' : '') +
        '</div>' +
        maandKeuze(M) +
      '</div>';

    if (!M.length) {
      app.innerHTML = kop + '<div class="leeg">Voor deze locatie zijn er nog geen maandcijfers. De data uit de monitoring of de verwachting uit de businesscase ontbreekt.</div>';
      return;
    }

    var basis = '#/locatie/' + k.id + '/' + nr;
    var mi = state.maand, c = M[mi], vorige = mi > 0 ? M[mi - 1] : null, mn = maandNaam(c.maand);
    var fout = {
      opbrengst: function (m) { return prestatie(m) < DREMPEL.prestatie; },
      prestatie: function (m) { return prestatie(m) < DREMPEL.prestatie; },
      verwachting: function () { return false; },
      piek: function (m) { return m.piek > l.netgrens; },
      overschrijdingen: function (m) { return m.overschrijdingen > 0; },
      eigenVerbruik: function () { return false; },
      beschikbaarheid: function (m) { return m.beschikbaarheid < DREMPEL.beschikbaarheid; },
      storingen: function (m) { return m.storingen > 0; }
    };

    // Wat ging er mis
    var mis = [];
    if (fout.opbrengst(c)) mis.push(['Opbrengst uit de markt ' + euro(c.opbrengst) + ': ' + prestatie(c) + '% van de businesscase (' + euro(c.verwachting) + ').', 'opbrengst']);
    if (fout.overschrijdingen(c)) mis.push(['Netgrens ' + c.overschrijdingen + ' keer overschreden. Hoogste piek ' + getal(c.piek) + ' kW bij een grens van ' + getal(l.netgrens) + ' kW.', 'net']);
    if (fout.beschikbaarheid(c)) mis.push(['Beschikbaarheid ' + getal(c.beschikbaarheid, 1) + '% van de maand. Drempel ' + DREMPEL.beschikbaarheid + '%.', 'beschikbaarheid']);
    if (l.tickets6m >= DREMPEL.tickets) mis.push([l.tickets6m + ' tickets in de laatste ' + DREMPEL.ticketPeriodeMaanden + ' maanden. Drempel ' + DREMPEL.tickets + '.', 'tickets']);
    if (fout.storingen(c)) mis.push([c.storingen + (c.storingen === 1 ? ' storing' : ' storingen') + ' in ' + mn + '.', 'storingen']);
    var lc = l.laden ? l.laden.maandcijfers[mi] : null, lv = l.laden && mi > 0 ? l.laden.maandcijfers[mi - 1] : null;
    if (lc && lc.beschikbaarheid < DREMPEL.beschikbaarheidLaden) mis.push(['Beschikbaarheid laadpunten ' + getal(lc.beschikbaarheid, 1) + '% van de maand. Drempel ' + DREMPEL.beschikbaarheidLaden + '%.', 'laadpunten']);
    if (lc && lc.storingen > 0) mis.push([lc.storingen + (lc.storingen === 1 ? ' storing' : ' storingen') + ' aan laadpunten in ' + mn + '.', 'laadpunten']);
    var misHtml = '<section class="mis ' + (mis.length ? 'mis--fout' : 'mis--goed') + '" aria-labelledby="mis">' +
      '<h2 id="mis">' + (mis.length ? 'Wat ging er mis in ' + mn : 'Niets afwijkends in ' + mn) + '</h2>' +
      (mis.length ? mis : [['Opbrengst binnen de businesscase, geen overschrijding van de netgrens, geen storingen.', null]]).map(function (t) {
        return '<div class="mis__item"><span class="dot ' + (mis.length ? 'dot--rood' : 'dot--groen') + '"></span><span class="mis__tekst">' + esc(t[0]) + '</span>' +
          (t[1] ? '<a class="mis__link" href="' + basis + '/' + t[1] + '" aria-label="Details: ' + esc(t[0]) + '">Details' + icon(ICON.pijl, 'icon--sm') + '</a>' : '') + '</div>';
      }).join('') + '</section>';

    // Tegels
    function tegel(label, waarde, eenheid, ref, isFout, onderwerp) {
      return '<a class="metric metric--link' + (isFout ? ' metric--fout' : '') + '" href="' + basis + '/' + onderwerp + '"><span class="metric__label">' + label + '</span>' +
        '<span class="metric__val">' + waarde + ' <span class="metric__unit">' + eenheid + '</span></span>' +
        '<span class="metric__ref">' + ref + '</span>' +
        '<span class="metric__meer">Details' + icon(ICON.pijl, 'icon--sm') + '</span></a>';
    }
    var ladenHtml = '';
    if (lc) {
      var fb = lc.beschikbaarheid < DREMPEL.beschikbaarheidLaden, fs = lc.storingen > 0;
      ladenHtml = '<section class="metrics" aria-label="Laden">' +
        tegel('Geladen energie', getal(lc.geladenKwh), 'kWh', lv ? 'Vorige maand ' + getal(lv.geladenKwh) + ' kWh' : 'Eerste maand in beeld', false, 'laden') +
        tegel('Beschikbaarheid laadpunten', getal(lc.beschikbaarheid, 1), '% van de maand', 'Drempel ' + DREMPEL.beschikbaarheidLaden + '%', fb, 'laadpunten') +
        tegel('Storingen laadpunten', getal(lc.storingen), lc.storingen === 1 ? 'storing' : 'storingen', fs ? 'Moet 0 zijn' : 'Geen storingen', fs, 'laadpunten') +
        tegel('Kostprijs per kWh', euroKwh(lc.kostprijs), 'per kWh', lv ? 'Vorige maand ' + euroKwh(lv.kostprijs) : 'Eerste maand in beeld', false, 'laden') +
        '<a class="metric metric--link samenspel" href="' + basis + '/samenspel"><span class="metric__label">Batterij en laden samen</span>' +
        '<span class="metric__ref">Hoe de batterij de laadvraag opvangt en de piek op de aansluiting verlaagt. Hier werkt de batterij als ' + ROL[l.laden.rol] + '.</span>' +
        '<span class="metric__meer">Details' + icon(ICON.pijl, 'icon--sm') + '</span></a></section>';
    }
    var tegels = '<section class="metrics" aria-label="Maandcijfers">' +
      tegel('Opbrengst uit de markt', euro(c.opbrengst), '', 'Businesscase ' + euro(c.verwachting) + ', ' + prestatie(c) + '% behaald', fout.opbrengst(c), 'opbrengst') +
      tegel('Hoogste netpiek', getal(c.piek), 'kW', 'Netgrens ' + getal(l.netgrens) + ' kW', fout.piek(c), 'net') +
      tegel('Netgrens overschreden', getal(c.overschrijdingen), 'keer', fout.overschrijdingen(c) ? 'Moet 0 zijn' : 'Geen overschrijding', fout.overschrijdingen(c), 'net') +
      tegel('Eigen verbruik', getal(c.eigenVerbruik), 'kWh', vorige ? 'Vorige maand ' + getal(vorige.eigenVerbruik) + ' kWh' : 'Eerste maand in beeld', false, 'eigen') +
      tegel('Beschikbaarheid', getal(c.beschikbaarheid, 1), '% van de maand', 'Drempel ' + DREMPEL.beschikbaarheid + '%', fout.beschikbaarheid(c), 'beschikbaarheid') +
      tegel('Storingen', getal(c.storingen), c.storingen === 1 ? 'storing' : 'storingen', fout.storingen(c) ? 'Moet 0 zijn' : 'Geen storingen', fout.storingen(c), 'storingen') +
      tegel('Tickets', getal(l.tickets6m), 'in ' + DREMPEL.ticketPeriodeMaanden + ' maanden', 'Drempel ' + DREMPEL.tickets + ' of meer', l.tickets6m >= DREMPEL.tickets, 'tickets') +
      '</section>' +
      '<p class="note">Alle zes de gegevens gaan in het maandrapport. Beschikbaarheid telt ook mee voor health score vraag 1. Tickets gaan in de health score en volgen niet de maandkeuze. Klik op een tegel voor de details.</p>';

    // Grafiek: opbrengst tegenover de businesscase, drempel als streepje
    var cumOp = 0, cumVer = 0;
    M.slice(0, mi + 1).forEach(function (m) { cumOp += m.opbrengst; cumVer += m.verwachting; });
    var cumP = Math.round(cumOp / cumVer * 100);
    var schaal = Math.max.apply(null, M.map(function (m) { return Math.max(m.opbrengst, m.verwachting); }));
    var grafiek = '<section class="grafiek" aria-labelledby="gr">' +
      '<div class="grafiek__kop"><h2 id="gr">Opbrengst tegenover de businesscase</h2>' +
      '<div class="grafiek__uitleg"><span><i class="sleutel sleutel--spoor"></i>Businesscase</span><span><i class="sleutel sleutel--vul"></i>Opbrengst</span>' +
      '<span><i class="sleutel sleutel--drempel"></i>Drempel ' + DREMPEL.prestatie + '%</span></div></div>' +
      '<div class="grafiek__plot" aria-hidden="true">' + M.map(function (m, i) {
        var p = prestatie(m), af = p < DREMPEL.prestatie;
        return '<div class="kol' + (i === mi ? ' is-current' : '') + '">' +
          '<span class="kol__pct' + (af ? ' slecht' : '') + '">' + p + '%</span>' +
          '<div class="kol__stapel"><span class="kol__spoor" style="height:' + (m.verwachting / schaal * 100) + '%"></span>' +
          '<span class="kol__vul" style="height:' + (m.opbrengst / schaal * 100) + '%"></span>' +
          '<span class="kol__drempel" style="bottom:' + (DREMPEL.prestatie / 100 * m.verwachting / schaal * 100) + '%"></span></div>' +
          '<span class="kol__maand">' + maandKort(m.maand) + '</span></div>';
      }).join('') + '</div>' +
      '<p class="cumulatief"><strong>Tot en met ' + mn + '</strong>: ' + euro(cumOp) + ' opbrengst van ' + euro(cumVer) + ' verwacht over ' + (mi + 1) + (mi === 0 ? ' maand' : ' maanden') + ', samen ' + cumP + '% van de businesscase.</p>' +
      '<p class="note">De businesscase loopt mee met het seizoen: in de winter is de verwachting lager dan in de zomer. De prestatie vergelijkt elke maand met de verwachting van die maand. De gekozen maand staat in het accent en een rood percentage ligt onder de drempel. Het cumulatieve cijfer is ter informatie en telt niet mee in de health score.</p></section>';

    // Tabel laatste maanden
    var RIJEN = [
      ['Opbrengst uit de markt', 'euro', 'opbrengst', euro],
      ['Businesscase', 'euro', 'verwachting', euro],
      ['Prestatie', '% van de businesscase', 'prestatie', function (v) { return v + '%'; }],
      ['Hoogste netpiek', 'kW', 'piek', function (v) { return getal(v); }],
      ['Netgrens overschreden', 'aantal', 'overschrijdingen', function (v) { return getal(v); }],
      ['Eigen verbruik', 'kWh', 'eigenVerbruik', function (v) { return getal(v); }],
      ['Beschikbaarheid', '% van de maand', 'beschikbaarheid', function (v) { return getal(v, 1); }],
      ['Storingen', 'aantal', 'storingen', function (v) { return getal(v); }]
    ];
    var tabel = '<section aria-labelledby="hist" style="display:flex;flex-direction:column;gap:12px">' +
      '<h2 id="hist" style="font-size:18px">Laatste ' + M.length + ' maanden</h2>' +
      '<div class="table-wrap"><table class="t history"><thead><tr><th scope="col" style="width:28%">Gegeven</th>' +
      M.map(function (m) { return '<th scope="col" class="num">' + maandKort(m.maand) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      RIJEN.map(function (r) {
        return '<tr><th scope="row">' + r[0] + ' <small>(' + r[1] + ')</small></th>' + M.map(function (m, i) {
          var f = fout[r[2]](m);
          return '<td class="num' + (i === mi ? ' is-current' : '') + (f ? ' slecht' : '') + '">' + r[3](r[2] === 'prestatie' ? prestatie(m) : m[r[2]]) + '</td>';
        }).join('') + '</tr>';
      }).join('') +
      '</tbody></table></div>' +
      '<p class="note">Rood is een afwijking: opbrengst onder ' + DREMPEL.prestatie + '% van de businesscase, piek boven de netgrens, een overschrijding, beschikbaarheid onder ' +
        DREMPEL.beschikbaarheid + '% of een storing. De gekozen maand is gemarkeerd.</p></section>';

    if (!l.laden) { app.innerHTML = kop + misHtml + grafiek + tegels + tabel; return; }
    var nLaad = (lc.beschikbaarheid < DREMPEL.beschikbaarheidLaden ? 1 : 0) + (lc.storingen > 0 ? 1 : 0), nBat = mis.length - nLaad;
    function tabKnop(id, naam, n) {
      return '<button type="button" class="tab" data-actie="tab" data-waarde="' + id + '" aria-pressed="' + (state.tab === id) + '">' + naam +
        (n ? '<span class="tab__n">' + n + (n === 1 ? ' afwijking' : ' afwijkingen') + '</span>' : '') + '</button>';
    }
    var laadNoot = '<p class="note">Een storing aan een laadpunt komt als ticket binnen en telt zo mee in de health score. De beschikbaarheid van de laadpunten telt niet apart mee. Klik op een tegel voor de details.</p>';
    app.innerHTML = kop + misHtml +
      '<div class="tabs" role="group" aria-label="Onderdeel van de locatie">' + tabKnop('batterij', 'Batterij en aansluiting', nBat) + tabKnop('laden', 'Laden', nLaad) + '</div>' +
      (state.tab === 'laden' ? ladenHtml + laadNoot : grafiek + tegels + tabel);
  }


  /* ---------- Scherm 3: detail bij een tegel van het locatiedashboard ---------- */
  var KORT = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  var WEEKDAG = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
  var DETAIL_TITEL = { opbrengst: 'Opbrengst uit de markt', net: 'Netgrens en pieken', eigen: 'Eigen verbruik', beschikbaarheid: 'Beschikbaarheid', storingen: 'Storingen', tickets: 'Tickets', laden: 'Laden', laadpunten: 'Laadpunten', samenspel: 'Batterij en laden samen' };
  function dagTekst(ym, dag) { var wd = new Date(Number(ym.slice(0, 4)), Number(ym.slice(5, 7)) - 1, dag).getDay(); return WEEKDAG[wd] + ' ' + dag + ' ' + KORT[Number(ym.slice(5, 7)) - 1]; }
  function datumTekst(iso) { return Number(iso.slice(8, 10)) + ' ' + KORT[Number(iso.slice(5, 7)) - 1] + ' ' + iso.slice(0, 4); }
  function duurTekst(u) {
    var min = Math.round(u * 60), h = Math.floor(min / 60), m = min % 60;
    return h ? h + ' u' + (m ? ' ' + m + ' min' : '') : m + ' min';
  }
  function eindDatum(ym, o) {
    var start = new Date(Number(ym.slice(0, 4)), Number(ym.slice(5, 7)) - 1, o.dag, Number(o.start.slice(0, 2)), Number(o.start.slice(3, 5)));
    return new Date(start.getTime() + o.uren * 3600000);
  }
  function eindTekst(ym, o) { var e = eindDatum(ym, o); return e.getDate() + ' ' + KORT[e.getMonth()] + ' ' + ('0' + e.getHours()).slice(-2) + ':' + ('0' + e.getMinutes()).slice(-2); }

  /* --- Grafieken: losse SVG's, geen bibliotheek. De breedte volgt de ruimte op het scherm. --- */
  var grafieken = [];   // functies (breedte) => svg, in dezelfde volgorde als de plekken op de pagina
  function plek(fn) { grafieken.push(fn); return '<div class="chart-slot" data-i="' + (grafieken.length - 1) + '"></div>'; }
  function tekenGrafieken() {
    var plekken = app.querySelectorAll('.chart-slot');
    for (var i = 0; i < plekken.length; i++) {
      var fn = grafieken[Number(plekken[i].getAttribute('data-i'))];
      if (fn && plekken[i].clientWidth) plekken[i].innerHTML = fn(Math.max(280, plekken[i].clientWidth));
    }
  }
  function stapGrootte(max, n) {
    var raw = (max / (n || 4)) || 1, e = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), f = raw / e;
    var nf = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
    return nf * e;
  }
  function tikken(min, max, n) { var st = stapGrootte(max - min, n), a = Math.floor(min / st) * st, b = Math.ceil(max / st - 1e-9) * st, t = []; for (var v = a; v <= b + st / 1000; v += st) t.push(v); return t; }

  // Lijngrafiek. o: w, h, xmin, xmax, xtikken [{x, t}], ytikken [getallen], yfmt, series [{klasse, punten [{x, y, tip}], gebied}], lijnen [{y, klasse, label}], markers [{x, y, klasse, tip}], label
  function lijn(o) {
    var lbl = o.ytikken.map(function (v) { return o.yfmt(v); }), lw = 0; lbl.forEach(function (t) { lw = Math.max(lw, t.length); });
    var m = { l: lw * 7 + 20, r: 16, t: 12, b: 32 }, x0 = m.l, x1 = o.w - m.r, y0 = o.h - m.b, y1 = m.t;
    var ymin = o.ytikken[0], ymax = o.ytikken[o.ytikken.length - 1];
    function sx(v) { return x0 + (v - o.xmin) / ((o.xmax - o.xmin) || 1) * (x1 - x0); }
    function sy(v) { return y0 - (v - ymin) / ((ymax - ymin) || 1) * (y0 - y1); }
    var s = '';
    o.ytikken.forEach(function (t, i) {
      s += '<line class="chart__raster" x1="' + x0 + '" x2="' + x1 + '" y1="' + sy(t).toFixed(1) + '" y2="' + sy(t).toFixed(1) + '"/>' +
        '<text class="chart__as" x="' + (x0 - 8) + '" y="' + (sy(t) + 4).toFixed(1) + '" text-anchor="end">' + lbl[i] + '</text>';
    });
    o.xtikken.forEach(function (t) { s += '<text class="chart__as" x="' + sx(t.x).toFixed(1) + '" y="' + (o.h - 8) + '" text-anchor="middle">' + t.t + '</text>'; });
    (o.lijnen || []).forEach(function (r) {
      s += '<line class="chart__ref chart__ref--' + r.klasse + '" x1="' + x0 + '" x2="' + x1 + '" y1="' + sy(r.y).toFixed(1) + '" y2="' + sy(r.y).toFixed(1) + '"/>';
      if (r.label) s += '<text class="chart__reflabel chart__reflabel--' + r.klasse + '" x="' + x1 + '" y="' + (sy(r.y) - 6).toFixed(1) + '" text-anchor="end">' + r.label + '</text>';
    });
    o.series.forEach(function (se) {
      var pts = se.punten.map(function (p) { return sx(p.x).toFixed(1) + ',' + sy(p.y).toFixed(1); }), d = 'M' + pts.join(' L');
      var eerste = se.punten[0], laatste = se.punten[se.punten.length - 1];
      if (se.gebied) s += '<path class="chart__gebied chart__gebied--' + se.klasse + '" d="' + d + ' L' + sx(laatste.x).toFixed(1) + ',' + y0 + ' L' + sx(eerste.x).toFixed(1) + ',' + y0 + ' Z"/>';
      s += '<path class="chart__lijn chart__lijn--' + se.klasse + '" pathLength="1" d="' + d + '"/>';
      if (se.stippen) se.punten.forEach(function (p) { s += '<circle class="chart__stip chart__stip--' + se.klasse + '" cx="' + sx(p.x).toFixed(1) + '" cy="' + sy(p.y).toFixed(1) + '" r="4"/>'; });
      se.punten.forEach(function (p) { if (p.tip) s += '<circle class="chart__hit" cx="' + sx(p.x).toFixed(1) + '" cy="' + sy(p.y).toFixed(1) + '" r="9"><title>' + esc(p.tip) + '</title></circle>'; });
    });
    (o.markers || []).forEach(function (p) {
      s += '<circle class="chart__punt chart__punt--' + p.klasse + '" cx="' + sx(p.x).toFixed(1) + '" cy="' + sy(p.y).toFixed(1) + '" r="6"><title>' + esc(p.tip) + '</title></circle>';
    });
    return '<svg class="chart" viewBox="0 0 ' + o.w + ' ' + o.h + '" width="' + o.w + '" height="' + o.h + '" role="img" aria-label="' + esc(o.label) + '">' + s + '</svg>';
  }

  // Staafgrafiek. o: w, h, items [{label, delen [{waarde, klasse}], tip, huidig}], ytikken, yfmt, lijnen, waardeFmt, label
  function staven(o) {
    var lbl = o.ytikken.map(function (v) { return o.yfmt(v); }), lw = 0; lbl.forEach(function (t) { lw = Math.max(lw, t.length); });
    var m = { l: lw * 7 + 20, r: 16, t: 20, b: 32 }, x0 = m.l, x1 = o.w - m.r, y0 = o.h - m.b, y1 = m.t, ymax = o.ytikken[o.ytikken.length - 1];
    function sy(v) { return y0 - v / ymax * (y0 - y1); }
    var n = o.items.length, band = (x1 - x0) / n, bw = Math.min(56, band * 0.64), s = '';
    o.ytikken.forEach(function (t, i) {
      s += '<line class="chart__raster" x1="' + x0 + '" x2="' + x1 + '" y1="' + sy(t).toFixed(1) + '" y2="' + sy(t).toFixed(1) + '"/>' +
        '<text class="chart__as" x="' + (x0 - 8) + '" y="' + (sy(t) + 4).toFixed(1) + '" text-anchor="end">' + lbl[i] + '</text>';
    });
    var skip = n > 14 ? Math.ceil(n / 8) : 1;
    o.items.forEach(function (it, i) {
      var bx = x0 + band * i + (band - bw) / 2, top = 0, tot = 0;
      it.delen.forEach(function (dl) { tot += dl.waarde; });
      it.delen.forEach(function (dl) {
        if (dl.waarde <= 0) return;
        var h = dl.waarde / ymax * (y0 - y1), y = y0 - (top + dl.waarde) / ymax * (y0 - y1); top += dl.waarde;
        s += '<rect class="chart__staaf chart__staaf--' + dl.klasse + (it.huidig ? ' is-current' : '') + '" x="' + bx.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="3"><title>' + esc(it.tip) + '</title></rect>';
      });
      if (o.waardeFmt && n <= 8 && tot > 0) s += '<text class="chart__waarde' + (it.huidig ? ' is-current' : '') + '" x="' + (bx + bw / 2).toFixed(1) + '" y="' + (sy(tot) - 6).toFixed(1) + '" text-anchor="middle">' + o.waardeFmt(tot) + '</text>';
      if (i % skip === 0) s += '<text class="chart__as' + (it.huidig ? ' is-current' : '') + '" x="' + (bx + bw / 2).toFixed(1) + '" y="' + (o.h - 8) + '" text-anchor="middle">' + it.label + '</text>';
    });
    (o.lijnen || []).forEach(function (r) {
      s += '<line class="chart__ref chart__ref--' + r.klasse + '" x1="' + x0 + '" x2="' + x1 + '" y1="' + sy(r.y).toFixed(1) + '" y2="' + sy(r.y).toFixed(1) + '"/>';
      if (r.label) s += '<text class="chart__reflabel chart__reflabel--' + r.klasse + '" x="' + x1 + '" y="' + (sy(r.y) - 6).toFixed(1) + '" text-anchor="end">' + r.label + '</text>';
    });
    return '<svg class="chart" viewBox="0 0 ' + o.w + ' ' + o.h + '" width="' + o.w + '" height="' + o.h + '" role="img" aria-label="' + esc(o.label) + '">' + s + '</svg>';
  }

  // Kalender van een maand: elke dag een vakje, gekleurd naar de status van die dag.
  function dagRaster(ym, n, info) {
    var eerste = (new Date(Number(ym.slice(0, 4)), Number(ym.slice(5, 7)) - 1, 1).getDay() + 6) % 7, h = '<div class="dagraster" role="list">';
    ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'].forEach(function (w) { h += '<span class="dagraster__kop" aria-hidden="true">' + w + '</span>'; });
    for (var i = 0; i < eerste; i++) h += '<span class="dagraster__leeg" aria-hidden="true"></span>';
    for (var dg = 1; dg <= n; dg++) { var x = info(dg); h += '<span class="dag dag--' + x.klasse + '" role="listitem" title="' + esc(x.tip) + '" aria-label="' + esc(x.tip) + '">' + dg + '</span>'; }
    return h + '</div>';
  }
  // Uren niet beschikbaar per dag, verdeeld over de dagen die een onderbreking beslaat.
  function uurPerDag(ym, n, onderbrekingen) {
    var uit = [], i;
    for (i = 0; i < n; i++) uit.push({ storing: 0, onderhoud: 0 });
    onderbrekingen.forEach(function (o) {
      var jaar = Number(ym.slice(0, 4)), maand = Number(ym.slice(5, 7)) - 1;
      var begin = new Date(jaar, maand, o.dag, Number(o.start.slice(0, 2)), Number(o.start.slice(3, 5))).getTime(), eind = begin + o.uren * 3600000;
      for (var dg = 0; dg < n; dg++) {
        var a = new Date(jaar, maand, dg + 1).getTime(), b = a + 86400000, deel = Math.min(b, eind) - Math.max(a, begin);
        if (deel > 0) uit[dg][o.type] += deel / 3600000;
      }
    });
    return uit;
  }

  // Horizontale staven, elk met een eigen kop erboven (voor lange namen).
  function balkenH(o) {
    var x0 = 4, x1 = o.w - 64, rij = 52, h = o.items.length * rij + 8, max = 0, s = '';
    o.items.forEach(function (it) { max = Math.max(max, it.waarde); });
    o.items.forEach(function (it, i) {
      var y = 8 + i * rij, w = Math.max(6, it.waarde / (max * 1.05) * (x1 - x0));
      s += '<text class="chart__kop" x="' + x0 + '" y="' + (y + 12) + '">' + esc(it.label) + '</text>' +
        '<rect class="chart__staaf chart__staaf--' + it.klasse + '" x="' + x0 + '" y="' + (y + 20) + '" width="' + w.toFixed(1) + '" height="16" rx="4"><title>' + esc(it.tip) + '</title></rect>' +
        '<text class="chart__waarde" x="' + (x0 + w + 8).toFixed(1) + '" y="' + (y + 33) + '">' + esc(it.tekst) + '</text>';
    });
    return '<svg class="chart" viewBox="0 0 ' + o.w + ' ' + h + '" width="' + o.w + '" height="' + h + '" role="img" aria-label="' + esc(o.label) + '">' + s + '</svg>';
  }

  function legenda(items) {
    return '<div class="grafiek__uitleg">' + items.map(function (i) { return '<span><i class="sleutel sleutel--' + i[0] + '"></i>' + i[1] + '</span>'; }).join('') + '</div>';
  }
  function kaart(titel, sub, inhoud, extra, breed) {
    return '<section class="chartkaart' + (breed ? ' chartkaart--breed' : '') + '"><div class="chartkaart__kop"><h2>' + titel + '</h2>' + (sub ? '<span class="chartkaart__sub">' + sub + '</span>' : '') + '</div>' + inhoud + (extra || '') + '</section>';
  }
  function momenten(lijst) {
    return '<ul class="momenten">' + lijst.map(function (x) {
      return '<li class="moment' + (x.fout ? ' moment--fout' : '') + '"><span class="moment__datum">' + x.datum + '</span><span class="moment__tekst">' + x.tekst + '</span></li>';
    }).join('') + '</ul>';
  }
  function cijfers(html) { return '<details class="cijfers"><summary>Cijfers als tabel</summary>' + html + '</details>'; }
  function tabelSmal(kop, rijen) {
    return '<div class="table-wrap"><table class="t t--smal"><thead><tr>' + kop.map(function (h) { return '<th scope="col"' + (h[1] ? ' class="num"' : '') + '>' + h[0] + '</th>'; }).join('') + '</tr></thead><tbody>' + rijen + '</tbody></table></div>';
  }
  function dagTabel(waarden, ym, fmt, kop) {
    var som = waarden.reduce(function (a, b) { return a + b; }, 0);
    return tabelSmal([['Dag'], [kop, true]], waarden.map(function (v, i) { return '<tr><th scope="row">' + dagTekst(ym, i + 1) + '</th><td class="num">' + fmt(v) + '</td></tr>'; }).join('') + '<tr class="totaal"><th scope="row">Totaal</th><td class="num">' + fmt(som) + '</td></tr>');
  }
  function leegBlok(tekst) { return '<div class="leeg">' + tekst + '</div>'; }
  function dagTikken(n, w) { var a = w < 520 ? [1, 10, 20, n] : [1, 5, 10, 15, 20, 25, n], t = []; a.forEach(function (d) { if (d <= n && !t.some(function (x) { return x.x === d; })) t.push({ x: d, t: d }); }); return t; }

  function renderDetail(klantId, nr, onderwerp) {
    var k = DATA.klanten.filter(function (x) { return x.id === klantId; })[0];
    var l = k && k.locaties[nr], basis = '#/locatie/' + klantId + '/' + nr;
    if (!l || !l.maandcijfers.length || (/^(laden|laadpunten|samenspel)$/.test(onderwerp) && !l.laden)) { location.hash = l ? basis : '#/'; return; }
    var M = l.maandcijfers;
    if (state.maand === null || state.maand < 0 || state.maand >= M.length) state.maand = M.length - 1;
    var mi = state.maand, c = M[mi], ym = c.maand, d = l.details[ym], mn = maandNaam(ym), n = d.opbrengstPerDag.length;
    var metMaand = true, samenvatting = '', inhoud = '';
    var lc = l.laden ? l.laden.maandcijfers[mi] : null, lv = l.laden && mi > 0 ? l.laden.maandcijfers[mi - 1] : null, ld = l.laden ? l.laden.details[ym] : null;
    grafieken = [];

    if (onderwerp === 'opbrengst') {
      samenvatting = 'Opbrengst ' + euro(c.opbrengst) + ' in ' + mn + ', ' + prestatie(c) + '% van de businesscase (' + euro(c.verwachting) + ').';
      var cum = 0, cumP = d.opbrengstPerDag.map(function (v, i) { cum += v; return { x: i + 1, y: cum, tip: dagTekst(ym, i + 1) + ': ' + euro(cum) + ' opgebouwd, die dag ' + euro(v) }; });
      var doel = function (f) { return [{ x: 1, y: c.verwachting * f / n }, { x: n, y: c.verwachting * f }]; };
      var tk = tikken(0, Math.max(c.verwachting, cum), 4), tk2 = tikken(0, Math.max.apply(null, d.opbrengstPerDag), 4);
      inhoud =
        kaart('Opbrengst opgebouwd over ' + mn, 'Totaal van de maand tot en met die dag',
          plek(function (w) { return lijn({ w: w, h: 280, xmin: 1, xmax: n, xtikken: dagTikken(n, w), ytikken: tk, yfmt: euro, label: 'Lijngrafiek van de opbrengst opgebouwd over ' + mn + ', eindigend op ' + euro(c.opbrengst),
            series: [{ klasse: 'doel', punten: doel(1) }, { klasse: 'drempel', punten: doel(DREMPEL.prestatie / 100) }, { klasse: 'hoofd', punten: cumP, gebied: true }] }); }) +
          legenda([['lijn', 'Opbrengst'], ['doel', 'Businesscase'], ['drempelstip', 'Drempel ' + DREMPEL.prestatie + '%']]), '', true) +
        kaart('Opbrengst per dag in ' + mn, 'In euro', plek(function (w) { return staven({ w: w, h: 240, ytikken: tk2, yfmt: euro, label: 'Staafgrafiek van de opbrengst per dag in ' + mn,
            items: d.opbrengstPerDag.map(function (v, i) { return { label: i + 1, huidig: true, tip: dagTekst(ym, i + 1) + ': ' + euro(v), delen: [{ waarde: v, klasse: 'hoofd' }] }; }) }); }), '', true) +
        cijfers(dagTabel(d.opbrengstPerDag, ym, euro, 'Opbrengst'));
    } else if (onderwerp === 'net') {
      var boven = d.pieken.filter(function (p) { return p.boven; });
      samenvatting = 'Netgrens ' + getal(l.netgrens) + ' kW. Hoogste piek ' + getal(c.piek) + ' kW. ' + (boven.length ? 'Netgrens ' + boven.length + ' keer overschreden in ' + mn + '.' : 'Niet overschreden in ' + mn + '.');
      var tkP = tikken(0, Math.max(l.netgrens * 1.05, c.piek), 4);
      var markers = (boven.length ? boven : [d.pieken[0]]).map(function (p) { return { x: p.dag, y: p.kw, klasse: boven.length ? 'rood' : 'hoofd', tip: dagTekst(ym, p.dag) + ' om ' + p.tijd + ': ' + getal(p.kw) + ' kW, ' + (p.kwartieren * 15) + ' min' }; });
      inhoud =
        kaart('Hoogste piek per dag in ' + mn, 'In kW, tegenover de netgrens',
          plek(function (w) { return lijn({ w: w, h: 300, xmin: 1, xmax: n, xtikken: dagTikken(n, w), ytikken: tkP, yfmt: getal, label: 'Lijngrafiek van de hoogste piek per dag in ' + mn + ' tegenover de netgrens van ' + getal(l.netgrens) + ' kW',
            lijnen: [{ y: l.netgrens, klasse: 'rood', label: 'Netgrens ' + getal(l.netgrens) + ' kW' }],
            series: [{ klasse: 'hoofd', gebied: true, punten: d.piekPerDag.map(function (v, i) { return { x: i + 1, y: v, tip: dagTekst(ym, i + 1) + ': ' + getal(v) + ' kW' }; }) }], markers: markers }); }) +
          legenda([['lijn', 'Hoogste piek per dag'], ['rood', boven.length ? 'Boven de netgrens' : 'Hoogste piek van de maand'], ['grens', 'Netgrens']]) +
          (boven.length ? momenten(boven.map(function (p) { return { fout: true, datum: dagTekst(ym, p.dag) + ' ' + p.tijd, tekst: getal(p.kw) + ' kW, ' + getal(p.kw - l.netgrens) + ' kW boven de grens, ' + (p.kwartieren * 15) + ' min' }; })) : ''), '', true) +
        cijfers(tabelSmal([['Moment'], ['Piek', true], ['Duur', true], ['Status']], d.pieken.map(function (p) {
          return '<tr><th scope="row">' + dagTekst(ym, p.dag) + ' om ' + p.tijd + '</th><td class="num">' + getal(p.kw) + ' kW</td><td class="num">' + (p.kwartieren * 15) + ' min</td><td>' + (p.boven ? 'Boven de grens' : 'Onder de grens') + '</td></tr>'; }).join('')));
    } else if (onderwerp === 'eigen') {
      var vorige = mi > 0 ? M[mi - 1] : null, dv = vorige ? l.details[vorige.maand].eigenVerbruikPerDag : null;
      var gem = c.eigenVerbruik / n, tkE = tikken(0, Math.max.apply(null, d.eigenVerbruikPerDag.concat(dv || [])), 4);
      samenvatting = 'Eigen verbruik ' + getal(c.eigenVerbruik) + ' kWh in ' + mn + (vorige ? '. Vorige maand ' + getal(vorige.eigenVerbruik) + ' kWh.' : '.');
      inhoud =
        kaart('Eigen verbruik per dag in ' + mn, 'In kWh' + (vorige ? ', met ' + maandNaam(vorige.maand) + ' ter vergelijking' : ''),
          plek(function (w) { return lijn({ w: w, h: 300, xmin: 1, xmax: n, xtikken: dagTikken(n, w), ytikken: tkE, yfmt: getal, label: 'Lijngrafiek van het eigen verbruik per dag in ' + mn,
            lijnen: [{ y: gem, klasse: 'doel', label: 'Gemiddeld ' + getal(gem) + ' kWh' }],
            series: (dv ? [{ klasse: 'vorig', punten: dv.map(function (v, i) { return { x: i + 1, y: v }; }) }] : []).concat([{ klasse: 'hoofd', gebied: true, punten: d.eigenVerbruikPerDag.map(function (v, i) { return { x: i + 1, y: v, tip: dagTekst(ym, i + 1) + ': ' + getal(v) + ' kWh' }; }) }]) }); }) +
          legenda([['lijn', mn.charAt(0).toUpperCase() + mn.slice(1)]].concat(vorige ? [['vorig', maandNaam(vorige.maand).charAt(0).toUpperCase() + maandNaam(vorige.maand).slice(1)]] : []).concat([['doel', 'Gemiddelde van de maand']])), '', true) +
        cijfers(dagTabel(d.eigenVerbruikPerDag, ym, function (v) { return getal(v) + ' kWh'; }, 'Eigen verbruik'));
    } else if (onderwerp === 'beschikbaarheid') {
      samenvatting = 'Beschikbaarheid ' + getal(c.beschikbaarheid, 1) + '% van ' + mn + '. ' + (d.uren > 0 ? duurTekst(d.uren) + ' niet beschikbaar. Drempel ' + DREMPEL.beschikbaarheid + '%.' : 'Geen onderbrekingen.');
      var uren = uurPerDag(ym, n, d.onderbrekingen), umax = Math.max.apply(null, uren.map(function (u) { return u.storing + u.onderhoud; }).concat([1]));
      inhoud = '<div class="chartrij">' +
        kaart('Dagen met een onderbreking', mn.charAt(0).toUpperCase() + mn.slice(1),
          dagRaster(ym, n, function (dg) {
            var u = uren[dg - 1], kl = u.storing > 0 ? 'storing' : u.onderhoud > 0 ? 'onderhoud' : 'ok', delen = [];
            if (u.storing > 0) delen.push('storing ' + duurTekst(u.storing)); if (u.onderhoud > 0) delen.push('gepland onderhoud ' + duurTekst(u.onderhoud));
            return { klasse: kl, tip: dagTekst(ym, dg) + ': ' + (delen.length ? delen.join(', ') : 'beschikbaar') };
          }) + legenda([['ok', 'Beschikbaar'], ['storing', 'Storing'], ['onderhoud', 'Gepland onderhoud']]) +
          (d.onderbrekingen.length ? momenten(d.onderbrekingen.map(function (o) { return { fout: o.type === 'storing', datum: dagTekst(ym, o.dag) + ' ' + o.start, tekst: esc(o.oorzaak) + ', ' + duurTekst(o.uren) + ', tot ' + eindTekst(ym, o) }; })) : '<p class="note">Geen onderbrekingen in ' + mn + '.</p>')) +
        kaart('Uren niet beschikbaar per dag', 'In ' + mn,
          plek(function (w) { return staven({ w: w, h: 260, ytikken: tikken(0, umax, 4), yfmt: function (v) { return getal(v) + ' u'; }, label: 'Staafgrafiek van de uren niet beschikbaar per dag in ' + mn,
            items: uren.map(function (u, i) { return { label: i + 1, huidig: true, tip: dagTekst(ym, i + 1) + ': ' + duurTekst(u.storing + u.onderhoud) + ' niet beschikbaar', delen: [{ waarde: u.storing, klasse: 'rood' }, { waarde: u.onderhoud, klasse: 'grijs' }] }; }) }); }) +
          legenda([['storing', 'Storing'], ['onderhoud', 'Gepland onderhoud']])) +
        '</div>' +
        cijfers(d.onderbrekingen.length ? tabelSmal([['Van'], ['Tot'], ['Duur', true], ['Oorzaak']], d.onderbrekingen.map(function (o) {
          return '<tr><th scope="row">' + dagTekst(ym, o.dag) + ' ' + o.start + '</th><td>' + eindTekst(ym, o) + '</td><td class="num">' + duurTekst(o.uren) + '</td><td>' + esc(o.oorzaak) + '</td></tr>'; }).join('')) : leegBlok('Geen onderbrekingen in ' + mn + '.'));
    } else if (onderwerp === 'storingen') {
      var st = d.onderbrekingen.filter(function (o) { return o.type === 'storing'; });
      samenvatting = c.storingen ? c.storingen + (c.storingen === 1 ? ' storing' : ' storingen') + ' in ' + mn + '.' : 'Geen storingen in ' + mn + '.';
      inhoud = '<div class="chartrij">' +
        kaart('Dagen met een storing', mn.charAt(0).toUpperCase() + mn.slice(1),
          dagRaster(ym, n, function (dg) {
            var dag = st.filter(function (o) { return o.dag === dg; });
            return { klasse: dag.length ? 'storing' : 'ok', tip: dagTekst(ym, dg) + ': ' + (dag.length ? dag.map(function (o) { return o.oorzaak + ', ' + duurTekst(o.uren); }).join('; ') : 'geen storing') };
          }) + legenda([['ok', 'Geen storing'], ['storing', 'Storing']])) +
        kaart('Duur per storing in ' + mn, st.length ? 'Hoe lang de batterij stil lag' : '', st.length ?
          plek(function (w) { return balkenH({ w: w, label: 'Staafgrafiek van de duur per storing in ' + mn, items: st.map(function (o) { return { label: dagTekst(ym, o.dag) + ' ' + o.start + ', ' + o.oorzaak, waarde: o.uren, klasse: 'rood', tekst: duurTekst(o.uren), tip: o.oorzaak + ', ' + duurTekst(o.uren) }; }) }); }) :
          leegBlok('Geen storingen in ' + mn + '.')) +
        '</div>' +
        (st.length ? cijfers(tabelSmal([['Datum'], ['Omschrijving'], ['Duur', true], ['Status']], st.map(function (o) {
          return '<tr><th scope="row">' + dagTekst(ym, o.dag) + ' ' + o.start + '</th><td>' + esc(o.oorzaak) + '</td><td class="num">' + duurTekst(o.uren) + '</td><td>' + (o.opgelost ? 'Opgelost' : 'Open') + '</td></tr>'; }).join(''))) : '');
    } else if (onderwerp === 'laden') {
      var gem = lc.geladenKwh / n, kmin = Math.min.apply(null, ld.kostprijsPerDag), kmax = Math.max.apply(null, ld.kostprijsPerDag);
      var tkL = tikken(0, Math.max.apply(null, ld.geladenPerDag), 4), tkK = tikken(Math.floor(kmin * 50) / 50, Math.ceil(kmax * 50) / 50, 4);
      samenvatting = 'In ' + mn + ' is ' + getal(lc.geladenKwh) + ' kWh geladen, tegen een kostprijs van gemiddeld ' + euroKwh(lc.kostprijs) + ' per kWh.' + (lv ? ' Vorige maand ' + getal(lv.geladenKwh) + ' kWh en ' + euroKwh(lv.kostprijs) + '.' : '');
      inhoud =
        kaart('Geladen energie per dag in ' + mn, 'In kWh',
          plek(function (w) { return lijn({ w: w, h: 280, xmin: 1, xmax: n, xtikken: dagTikken(n, w), ytikken: tkL, yfmt: getal, label: 'Lijngrafiek van de geladen energie per dag in ' + mn,
            lijnen: [{ y: gem, klasse: 'doel', label: 'Gemiddeld ' + getal(gem) + ' kWh' }],
            series: [{ klasse: 'hoofd', gebied: true, punten: ld.geladenPerDag.map(function (v, i) { return { x: i + 1, y: v, tip: dagTekst(ym, i + 1) + ': ' + getal(v) + ' kWh' }; }) }] }); }) +
          legenda([['lijn', 'Geladen per dag'], ['doel', 'Gemiddelde van de maand']]), '', true) +
        kaart('Kostprijs per kWh per dag in ' + mn, 'In euro per kWh',
          plek(function (w) { return lijn({ w: w, h: 260, xmin: 1, xmax: n, xtikken: dagTikken(n, w), ytikken: tkK, yfmt: function (v) { return '€ ' + getal(v, 2); }, label: 'Lijngrafiek van de kostprijs per kWh per dag in ' + mn,
            lijnen: [{ y: lc.kostprijs, klasse: 'doel', label: 'Gemiddeld ' + euroKwh(lc.kostprijs) }],
            series: [{ klasse: 'hoofd', punten: ld.kostprijsPerDag.map(function (v, i) { return { x: i + 1, y: v, tip: dagTekst(ym, i + 1) + ': ' + euroKwh(v) + ' per kWh' }; }) }] }); }) +
          legenda([['lijn', 'Kostprijs per dag'], ['doel', 'Gewogen gemiddelde van de maand']]), '', true) +
        cijfers(tabelSmal([['Dag'], ['Geladen', true], ['Kostprijs per kWh', true]], ld.geladenPerDag.map(function (v, i) {
          return '<tr><th scope="row">' + dagTekst(ym, i + 1) + '</th><td class="num">' + getal(v) + ' kWh</td><td class="num">' + euroKwh(ld.kostprijsPerDag[i]) + '</td></tr>'; }).join('') +
          '<tr class="totaal"><th scope="row">Totaal</th><td class="num">' + getal(lc.geladenKwh) + ' kWh</td><td class="num">' + euroKwh(lc.kostprijs) + '</td></tr>'));
    } else if (onderwerp === 'laadpunten') {
      var ls = ld.storingen;
      samenvatting = 'Beschikbaarheid van de ' + l.laden.laadpunten + ' laadpunten ' + getal(lc.beschikbaarheid, 1) + '% van ' + mn + '. ' + (ls.length ? ls.length + (ls.length === 1 ? ' storing' : ' storingen') + '. ' : 'Geen storingen. ') + 'Drempel ' + DREMPEL.beschikbaarheidLaden + '%.';
      inhoud = '<div class="chartrij">' +
        kaart('Dagen met een storing aan een laadpunt', mn.charAt(0).toUpperCase() + mn.slice(1),
          dagRaster(ym, n, function (dg) {
            var dag = ls.filter(function (o) { return o.dag === dg; });
            return { klasse: dag.length ? 'storing' : 'ok', tip: dagTekst(ym, dg) + ': ' + (dag.length ? dag.map(function (o) { return o.oorzaak + ', ' + o.punten + ' van ' + l.laden.laadpunten + ' laadpunten, ' + duurTekst(o.uren); }).join('; ') : 'geen storing') };
          }) + legenda([['ok', 'Geen storing'], ['storing', 'Storing']])) +
        kaart('Duur per storing in ' + mn, ls.length ? 'Hoe lang de laadpunten stil lagen' : '', ls.length ?
          plek(function (w) { return balkenH({ w: w, label: 'Staafgrafiek van de duur per storing aan laadpunten in ' + mn, items: ls.map(function (o) { return { label: dagTekst(ym, o.dag) + ' ' + o.start + ', ' + o.oorzaak + ', ' + o.punten + (o.punten === 1 ? ' laadpunt' : ' laadpunten'), waarde: o.uren, klasse: 'rood', tekst: duurTekst(o.uren), tip: o.oorzaak + ', ' + duurTekst(o.uren) }; }) }); }) :
          leegBlok('Geen storingen aan laadpunten in ' + mn + '.')) +
        '</div>' +
        (ls.length ? cijfers(tabelSmal([['Datum'], ['Omschrijving'], ['Laadpunten', true], ['Duur', true], ['Status']], ls.map(function (o) {
          return '<tr><th scope="row">' + dagTekst(ym, o.dag) + ' ' + o.start + '</th><td>' + esc(o.oorzaak) + '</td><td class="num">' + o.punten + ' van ' + l.laden.laadpunten + '</td><td class="num">' + duurTekst(o.uren) + '</td><td>' + (o.opgelost ? 'Opgelost' : 'Open') + '</td></tr>'; }).join(''))) : '');
    } else if (onderwerp === 'samenspel') {
      var zonder = ld.piekZonderBatterij, met = d.piekPerDag, via = ld.viaBatterijPerDag, grens = l.netgrens;
      var dZonder = zonder.filter(function (v) { return v > grens; }).length, dMet = met.filter(function (v) { return v > grens; }).length;
      var viaTot = via.reduce(function (a, b) { return a + b; }, 0), aandeel = Math.round(viaTot / lc.geladenKwh * 100);
      var dagen = function (x) { return x + (x === 1 ? ' dag' : ' dagen'); };
      var tkS = tikken(0, Math.max(Math.max.apply(null, zonder), grens * 1.05), 4), tkB = tikken(0, Math.max.apply(null, ld.geladenPerDag), 4);
      samenvatting = 'Zonder batterij was de netgrens in ' + mn + ' op ' + dagen(dZonder) + ' overschreden, nu op ' + dagen(dMet) + '. Van de geladen energie ging ' + aandeel + '% via de batterij (' + getal(viaTot) + ' kWh).';
      var rolTekst = l.laden.rol === 'verschuiver' ? 'De laadvraag is verschuifbaar: de voertuigen staan er de hele nacht. De batterij verschuift het laden naar de goedkoopste uren.' : 'De laadvraag is niet verschuifbaar: wie aankomt, laadt nu. De batterij vangt de piek op en knipt de inkoop los van het laadmoment.';
      inhoud =
        kaart('Hoogste piek per dag op de aansluiting', 'In kW, met en zonder batterij',
          plek(function (w) { return lijn({ w: w, h: 300, xmin: 1, xmax: n, xtikken: dagTikken(n, w), ytikken: tkS, yfmt: getal, label: 'Lijngrafiek van de hoogste piek per dag in ' + mn + ', met en zonder batterij, tegenover de netgrens van ' + getal(grens) + ' kW',
            lijnen: [{ y: grens, klasse: 'rood', label: 'Netgrens ' + getal(grens) + ' kW' }],
            series: [{ klasse: 'vorig', punten: zonder.map(function (v, i) { return { x: i + 1, y: v, tip: dagTekst(ym, i + 1) + ': ' + getal(v) + ' kW zonder batterij' }; }) },
              { klasse: 'hoofd', gebied: true, punten: met.map(function (v, i) { return { x: i + 1, y: v, tip: dagTekst(ym, i + 1) + ': ' + getal(v) + ' kW met batterij' }; }) }] }); }) +
          legenda([['lijn', 'Met batterij'], ['vorig', 'Zonder batterij'], ['grens', 'Netgrens']]) + '<p class="note">' + rolTekst + '</p>', '', true) +
        kaart('Geladen energie per dag in ' + mn, 'In kWh, direct en via de batterij',
          plek(function (w) { return staven({ w: w, h: 260, ytikken: tkB, yfmt: getal, label: 'Staafgrafiek van de geladen energie per dag in ' + mn + ', direct en via de batterij',
            items: ld.geladenPerDag.map(function (v, i) { return { label: i + 1, huidig: true, tip: dagTekst(ym, i + 1) + ': ' + getal(v) + ' kWh, waarvan ' + getal(via[i]) + ' kWh via de batterij', delen: [{ waarde: v - via[i], klasse: 'rustig' }, { waarde: via[i], klasse: 'hoofd' }] }; }) }); }) +
          legenda([['rustig', 'Direct van het net'], ['vul', 'Via de batterij']]), '', true) +
        cijfers(tabelSmal([['Dag'], ['Geladen', true], ['Via batterij', true], ['Piek met batterij', true], ['Piek zonder batterij', true]], ld.geladenPerDag.map(function (v, i) {
          return '<tr><th scope="row">' + dagTekst(ym, i + 1) + '</th><td class="num">' + getal(v) + ' kWh</td><td class="num">' + getal(via[i]) + ' kWh</td><td class="num' + (met[i] > grens ? ' slecht' : '') + '">' + getal(met[i]) + ' kW</td><td class="num' + (zonder[i] > grens ? ' slecht' : '') + '">' + getal(zonder[i]) + ' kW</td></tr>'; }).join('')));
    } else {
      var T = l.ticketLijst, Tm = T.filter(function (t) { return t.datum.slice(0, 7) === ym; });
      samenvatting = Tm.length + (Tm.length === 1 ? ' ticket' : ' tickets') + ' in ' + mn + '. In de laatste ' + DREMPEL.ticketPeriodeMaanden + ' maanden samen ' + l.tickets6m + ', drempel ' + DREMPEL.tickets + ' of meer.';
      inhoud = '<div class="chartrij">' +
        kaart('Dagen met een ticket', mn.charAt(0).toUpperCase() + mn.slice(1),
          dagRaster(ym, n, function (dg) {
            var dag = Tm.filter(function (t) { return Number(t.datum.slice(8, 10)) === dg; }), open = dag.some(function (t) { return t.status !== 'Opgelost'; });
            return { klasse: dag.length ? (open ? 'open' : 'ticket') : 'ok', tip: dagTekst(ym, dg) + ': ' + (dag.length ? dag.map(function (t) { return t.nr + ' ' + t.onderwerp + ' (' + t.status.toLowerCase() + ')'; }).join('; ') : 'geen ticket') };
          }) + legenda([['ok', 'Geen ticket'], ['ticket', 'Opgelost'], ['open', 'In behandeling']])) +
        kaart('Tickets in ' + mn, Tm.length ? 'Nieuwste eerst' : '', Tm.length ? momenten(Tm.map(function (t) { return { fout: t.status !== 'Opgelost', datum: datumTekst(t.datum), tekst: esc(t.nr) + ', ' + esc(t.onderwerp) + '. ' + esc(t.status) }; })) : leegBlok('Geen tickets in ' + mn + '.')) +
        '</div>';
    }

    app.innerHTML =
      '<nav class="crumbs" aria-label="Kruimelpad"><a class="back-btn" href="' + basis + '">' + icon(ICON.chevronLinks, 'icon--sm') + 'Terug naar ' + esc(l.naam) + '</a>' +
        '<span>' + esc(k.naam) + '</span></nav>' +
      '<div class="page-head"><div class="page-head__text"><h1>' + DETAIL_TITEL[onderwerp] + '</h1>' +
        '<span class="subline">' + esc(l.naam) + (metMaand ? ', ' + mn : '') + '</span></div>' +
        (metMaand ? maandKeuze(M) : '') + '</div>' +
      '<p class="detail__samenvatting">' + esc(samenvatting) + '</p>' +
      '<div class="detail">' + inhoud + '</div>';
    tekenGrafieken();
  }

  /* ---------- Routering en gebeurtenissen ---------- */
  var RE_LOC = /^#\/locatie\/([^/]+)\/(\d+)$/;
  var RE_DET = /^#\/locatie\/([^/]+)\/(\d+)\/(opbrengst|net|eigen|beschikbaarheid|storingen|tickets|laden|laadpunten|samenspel)$/;
  function tekenHuidige() {
    var m = location.hash.match(RE_LOC), dm = location.hash.match(RE_DET);
    if (m) renderLocatie(m[1], Number(m[2])); else if (dm) renderDetail(dm[1], Number(dm[2]), dm[3]);
  }
  var entreeTimer, maandTimer;
  function route() {
    var m = location.hash.match(RE_LOC), dm = location.hash.match(RE_DET);
    app.classList.add('is-entering');
    clearTimeout(entreeTimer);
    entreeTimer = setTimeout(function () { app.classList.remove('is-entering'); }, 900);
    if (m) { renderLocatie(m[1], Number(m[2])); } else if (dm) { renderDetail(dm[1], Number(dm[2]), dm[3]); } else { state.maand = null; state.tab = 'batterij'; renderOverzicht(); }
    window.scrollTo(0, 0);
  }

  app.addEventListener('click', function (e) {
    var el = e.target.closest('[data-actie]');
    if (!el || el.tagName === 'INPUT') return;
    var actie = el.getAttribute('data-actie');
    if (actie === 'tab') {
      state.tab = el.getAttribute('data-waarde'); tekenHuidige();
      var nieuw = app.querySelector('[data-actie="tab"][data-waarde="' + state.tab + '"]'); if (nieuw) nieuw.focus({ preventScroll: true });
      return;
    }
    if (actie === 'filter') { var w = el.getAttribute('data-waarde'); state.filter = state.filter === w ? '' : w; }
    if (actie === 'klap') { var id = el.getAttribute('data-klant'); state.open[id] = el.getAttribute('aria-expanded') !== 'true'; state.klap = { id: id, open: state.open[id] }; }
    if (actie === 'alles') { var alles = DATA.klanten.every(function (k) { return state.open[k.id]; }); DATA.klanten.forEach(function (k) { state.open[k.id] = !alles; }); }
    if (actie === 'charge') state.charge = !state.charge;
    if (actie === 'wis') { state.filter = ''; state.zoek = ''; state.charge = false; var z = document.getElementById('zoek'); if (z) z.value = ''; }
    metFocus(renderLijst);
  });

  app.addEventListener('change', function (e) {
    var el = e.target;
    if (el.getAttribute('data-actie') === 'rapport') { state.rapport[el.getAttribute('data-klant')] = el.checked; metFocus(renderLijst); }
    if (el.id === 'maand') { state.maand = Number(el.value);
      app.classList.add('is-maand');
      clearTimeout(maandTimer);
      maandTimer = setTimeout(function () { app.classList.remove('is-maand'); }, 400);
      tekenHuidige();
      var sel = document.getElementById('maand'); if (sel) sel.focus({ preventScroll: true });
    }
  });

  app.addEventListener('input', function (e) {
    if (e.target.id === 'zoek') { state.zoek = e.target.value; renderLijst(); }
  });

  var resizeTimer, laatsteBreedte = window.innerWidth;
  window.addEventListener('resize', function () {
    if (window.innerWidth === laatsteBreedte) return;
    laatsteBreedte = window.innerWidth;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { if (location.hash.match(RE_DET)) tekenGrafieken(); }, 150);
  });
  window.addEventListener('hashchange', route);
  route();
})();
