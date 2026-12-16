/* Volleybal TurfApp — prototype v0.1
   Alles draait in de browser en staat alleen in het geheugen: na herladen is alles weg.
   Schermen: start, teams, prep (wedstrijd voorbereiden), match (wedstrijd), stats. */
(function () {
  'use strict';

  // ---------- Hulpjes ----------
  const $app = document.getElementById('app');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let uid = 1;
  const nid = (p) => p + (uid++);
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const other = (t) => (t === 'A' ? 'B' : 'A');
  const pad = (n) => String(n).padStart(2, '0');
  const nowTime = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };

  const FUNCS = ['SV', 'PL', 'MA', 'DIA', 'LIB'];
  const FUNC_NAMES = { SV: 'spelverdeler', PL: 'passer-loper', MA: 'middenaanvaller', DIA: 'diagonaal', LIB: 'libero' };

  const ACTIONS = {
    service: { label: 'Service', ratings: [['in', 'In spel'], ['fout', 'Fout'], ['ace', 'Ace']] },
    pass: { label: 'Pass', ratings: [['goed', 'Goed'], ['matig', 'Matig'], ['fout', 'Fout']] },
    setup: { label: 'Setup', ratings: [['goed', 'Goed'], ['matig', 'Matig'], ['fout', 'Fout']] },
    aanval: { label: 'Aanval', ratings: [['punt', 'Punt'], ['verdedigd', 'Verdedigd'], ['fout', 'Fout']] },
    blok: { label: 'Blok', ratings: [['punt', 'Punt'], ['aanraking', 'Aanraking'], ['fout', 'Fout']] },
    verdediging: { label: 'Verdediging', ratings: [['goed', 'Goed'], ['fout', 'Fout']] }
  };
  const ACTION_ORDER = ['service', 'pass', 'setup', 'aanval', 'blok', 'verdediging'];

  const LOCS = {
    'achterB-l': 'Uit achter links (kant B)', 'achterB-m': 'Uit achter midden (kant B)', 'achterB-r': 'Uit achter rechts (kant B)',
    'achterA-l': 'Uit achter links (kant A)', 'achterA-m': 'Uit achter midden (kant A)', 'achterA-r': 'Uit achter rechts (kant A)',
    'uit-l': 'Uit links', 'uit-r': 'Uit rechts', 'net': 'Net', 'veld-A': 'In het veld (kant A)', 'veld-B': 'In het veld (kant B)'
  };

  // Lineup-index i = rotatiepositie i+1. Volgorde op het scherm (bovenste rij eerst).
  const ORDER_A = [3, 2, 1, 4, 5, 0]; // Team A onder: voorrij 4-3-2, achterrij 5-6-1
  const ORDER_B = [0, 5, 4, 1, 2, 3]; // Team B boven (gespiegeld): achterrij 1-6-5, voorrij 2-3-4
  const BACKROW = [0, 4, 5];

  const ICON = {
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l9 8h-3v9h-4v-6h-4v6H6v-9H3z"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>',
    chev: '<svg class="ta-tile__chev" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M9 5l7 7-7 7"/></svg>',
    swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h14l-3-3M20 16H6l3 3"/></svg>',
    undo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M5 20v-6M12 20V9M19 20V4"/></svg>',
    shirt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M8 3l4 2 4-2 5 4-3 3-2-1v12H8V9l-2 1-3-3z"/></svg>',
    save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M5 3h11l3 3v15H5zM8 3v6h8V3M8 21v-7h8v7"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-4 3-6 6.5-6s6 2 6.5 6"/><circle cx="17" cy="9" r="2.8"/><path d="M16 14c3 0 5 2 5.5 5"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>',
    folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 6h7l2 2h9v11H3z"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/></svg>',
    pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>'
  };

  // ---------- Toestand ----------
  const S = {
    screen: 'start',
    teams: [],
    pick: { turf: null, opp: null },     // gekozen team per paneel
    form: { turf: null, opp: null },     // open spelerformulier per paneel
    newTeam: { turf: null, opp: null },  // open veld "Nieuwe teamnaam"
    prep: null,
    match: null,
    undo: [],
    ui: { menu: null, dialog: null, toast: null, statsBack: 'start' }
  };

  function seed() {
    const t1 = { id: nid('t'), name: 'VC Veghel HS1', kind: 'turf', players: [] };
    [[4, 'Tim de Vries', ['SV', 'DIA']], [6, 'Sven Jansen', ['PL', 'DIA']], [7, 'Rik Mulder', ['MA']], [9, 'Kees Verhoeven', ['MA', 'PL']],
      [10, 'Daan Smits', ['SV']], [12, 'Mark van Loon', ['LIB']], [13, 'Bas Peters', ['PL']], [18, 'Niels Koopman', ['LIB']], [3, 'Joris Bakker', ['PL']]]
      .forEach(([nr, name, funcs]) => t1.players.push({ id: nid('p'), nr, name, funcs }));
    const t2 = { id: nid('t'), name: 'Goirle HS1', kind: 'opp', players: [] };
    [14, 10, 7, 5, 3, 1, 8, 11].forEach((nr) => t2.players.push({ id: nid('p'), nr, name: '', funcs: [] }));
    S.teams.push(t1, t2);
    S.pick.turf = t1.id; S.pick.opp = t2.id;
  }

  const teamById = (id) => S.teams.find((t) => t.id === id);
  const teamsOf = (kind) => S.teams.filter((t) => t.kind === kind);

  // ---------- Meldingen ----------
  let toastTimer = null;
  function toast(kind, tag, text, ms) {
    S.ui.toast = { kind, tag, text };
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { S.ui.toast = null; render(); }, ms || 3200);
  }

  // ---------- Render ----------
  function render() {
    const scr = { start: vStart, teams: vTeams, prep: vPrep, match: vMatch, stats: vStats }[S.screen];
    let html = scr();
    if (S.ui.dialog) html += vDialog();
    if (S.ui.toast) html += `<div class="toast" role="status"><div class="ta-note ta-note--${S.ui.toast.kind}"><span class="ta-note__tag">${esc(S.ui.toast.tag)}</span><span class="ta-note__text">${esc(S.ui.toast.text)}</span></div></div>`;
    $app.innerHTML = html;
    const f = $app.querySelector('[data-autofocus]');
    if (f) { f.focus(); if (f.select) f.select(); }
  }

  function topbar(left, title, right) {
    return `<header class="topbar"><div class="topbar__left">${left || ''}</div>
      <div class="topbar__center"><div class="ta-wordmark">Volleybal <b>TurfApp</b></div>${title ? `<div class="topbar__title">${esc(title)}</div>` : ''}</div>
      <div class="topbar__right">${right || ''}</div></header>`;
  }
  const btnBack = (act) => `<button class="ta-btn ta-btn--sm" data-act="${act}">${ICON.back}Terug</button>`;
  const btnMenu = `<button class="ta-btn ta-btn--sm" data-act="go-start">${ICON.home}Menu</button>`;

  // ---------- Start ----------
  function vStart() {
    const hasMatch = !!S.match && !S.match.ended;
    const tile = (act, icon, title, sub, disabled) => `<button class="ta-tile" data-act="${act}" ${disabled ? 'disabled aria-disabled="true"' : ''}>
      <span class="ta-tile__icon">${icon}</span><span class="ta-tile__body"><span class="ta-tile__title">${title}</span><span class="ta-tile__sub">${sub}</span></span>${ICON.chev}</button>`;
    return `<main class="screen">
      <div class="start-head"><div class="ta-wordmark">Volleybal <b>TurfApp</b></div></div>
      <div class="start-grid">
        ${tile('go-prep', ICON.plus, 'Nieuwe wedstrijd', 'Stel teams, opties en opstelling in')}
        ${tile('go-match', ICON.play, 'Wedstrijd hervatten', hasMatch ? 'Ga verder met de lopende wedstrijd' : 'Geen lopende wedstrijd in deze sessie', !hasMatch)}
        ${tile('go-teams', ICON.users, 'Teams en spelers', 'Beheer teams, rugnummers en functies')}
        ${tile('go-stats', ICON.chart, 'Statistieken', S.match ? 'Bekijk resultaten van deze wedstrijd' : 'Nog geen wedstrijd geturfd', !S.match)}
        ${tile('noop', ICON.gear, 'Instellingen', 'Spelregels en regelprofielen · komt later', true)}
        ${tile('noop', ICON.folder, 'Wedstrijdarchief', 'Opslaan en Excel-export · komt later', true)}
      </div>
      <div class="start-foot"><span>Volleybal TurfApp · prototype v0.1</span><span>Gegevens worden nog niet opgeslagen</span><span>Voor iPad in Safari</span></div>
    </main>`;
  }

  // ---------- Teams en spelers ----------
  function vTeams() {
    return `<main class="screen">${topbar(btnBack('go-start'), 'Teams en spelers', '')}
      <div class="teams-grid">${vTeamPanel('turf')}${vTeamPanel('opp')}</div>
      <div class="bottombar">
        <button class="ta-btn ta-btn--confirm" data-act="go-prep">${ICON.play}Wedstrijd voorbereiden</button>
      </div></main>`;
  }

  function vTeamPanel(kind) {
    const team = teamById(S.pick[kind]);
    const list = teamsOf(kind);
    const nt = S.newTeam[kind];
    const form = S.form[kind];
    const title = kind === 'turf' ? 'Turfteam' : 'Tegenstander';
    let rows = '';
    if (team) {
      const players = team.players.slice().sort((a, b) => a.nr - b.nr);
      rows = players.length ? players.map((p) => form && form.editId === p.id ? vPlayerForm(kind, form) : `
        <div class="ta-panel__row"><span class="ta-nr">${p.nr}</span><span class="ta-cell">${esc(p.name)}</span>
          <span class="ta-cell">${p.funcs.map((f) => `<span class="ta-chip${f === 'LIB' ? ' ta-chip--lib' : ''}" title="${FUNC_NAMES[f]}">${f}</span>`).join('')}</span>
          <span class="row-actions"><button class="ta-btn ta-btn--sm ta-btn--icon ta-btn--ghost" data-act="p-edit" data-kind="${kind}" data-id="${p.id}" aria-label="Speler ${p.nr} wijzigen">${ICON.pen}</button>
          <button class="ta-btn ta-btn--sm ta-btn--icon ta-btn--danger" data-act="p-del" data-kind="${kind}" data-id="${p.id}" aria-label="Speler ${p.nr} verwijderen">${ICON.trash}</button></span></div>`).join('')
        : '<div class="empty">Nog geen spelers. Voeg een speler toe met + Speler.</div>';
    }
    return `<section class="ta-panel${kind === 'opp' ? ' ta-panel--b' : ''}">
      <div class="ta-panel__head"><span class="ta-panel__title">${title}</span>
        <button class="ta-btn ta-btn--sm" data-act="p-add" data-kind="${kind}" ${team ? '' : 'disabled'}>${ICON.plus}Speler</button></div>
      <div class="ta-panel__body">
        <div class="team-pick">
          <select class="ta-select" data-act="team-pick" data-kind="${kind}" aria-label="Teamnaam ${title}">
            ${list.length ? list.map((t) => `<option value="${t.id}" ${t.id === S.pick[kind] ? 'selected' : ''}>${esc(t.name)}</option>`).join('') : '<option value="">Nog geen teams</option>'}
          </select>
          <button class="ta-btn ta-btn--sm ta-btn--ghost" data-act="team-new" data-kind="${kind}">${ICON.plus}Team toevoegen</button>
        </div>
        ${nt ? `<div class="newteam"><input class="ta-input" data-bind="newteam" data-kind="${kind}" placeholder="Nieuwe teamnaam" value="${esc(nt.name)}" data-autofocus aria-label="Nieuwe teamnaam">
          <button class="ta-btn ta-btn--sm ta-btn--confirm" data-act="team-save" data-kind="${kind}">Team opslaan</button>
          <button class="ta-btn ta-btn--sm ta-btn--ghost" data-act="team-cancel" data-kind="${kind}">Annuleren</button></div>
          ${nt.err ? `<div class="err" style="color:var(--accent)">${esc(nt.err)}</div>` : ''}` : ''}
        ${team ? `<div class="ta-panel__row"><span class="ta-panel__th">Nr.</span><span class="ta-panel__th">Naam (optioneel)</span><span class="ta-panel__th">Functies (optioneel)</span><span></span></div>` : ''}
        ${form && !form.editId ? vPlayerForm(kind, form) : ''}
        ${rows}
      </div></section>`;
  }

  function vPlayerForm(kind, f) {
    return `<form class="playerform" data-form="player" data-kind="${kind}" novalidate>
      <div class="playerform__line">
        <input class="ta-input${f.err ? ' is-invalid' : ''}" data-bind="pf-nr" data-kind="${kind}" inputmode="numeric" pattern="[0-9]*" placeholder="Nr." value="${esc(f.nr)}" aria-label="Rugnummer (verplicht)" data-autofocus>
        <input class="ta-input" data-bind="pf-name" data-kind="${kind}" placeholder="Naam (optioneel)" value="${esc(f.name)}" aria-label="Naam (optioneel)">
      </div>
      <div class="funcs" role="group" aria-label="Functies (optioneel)">${FUNCS.map((fn) => `<button type="button" data-act="pf-func" data-kind="${kind}" data-f="${fn}" aria-pressed="${f.funcs.includes(fn)}" title="${FUNC_NAMES[fn]}">${fn}</button>`).join('')}</div>
      ${f.err ? `<div class="err" role="alert">${esc(f.err)}</div>` : ''}
      <div class="row-actions"><button class="ta-btn ta-btn--sm ta-btn--confirm" type="submit">${f.editId ? 'Wijziging opslaan' : 'Speler toevoegen'}</button>
      <button class="ta-btn ta-btn--sm ta-btn--ghost" type="button" data-act="pf-cancel" data-kind="${kind}">Annuleren</button></div>
    </form>`;
  }

  function savePlayer(kind) {
    const f = S.form[kind]; const team = teamById(S.pick[kind]);
    const raw = String(f.nr).trim();
    const nr = Number(raw);
    if (!raw) { f.err = 'Rugnummer is verplicht.'; return render(); }
    if (!/^\d{1,2}$/.test(raw) || nr < 1 || nr > 99) { f.err = 'Gebruik een rugnummer van 1 tot en met 99.'; return render(); }
    if (team.players.some((p) => p.nr === nr && p.id !== f.editId)) { f.err = `Rugnummer ${nr} bestaat al in ${team.name}.`; return render(); }
    if (f.editId) Object.assign(team.players.find((p) => p.id === f.editId), { nr, name: f.name.trim(), funcs: f.funcs.slice() });
    else team.players.push({ id: nid('p'), nr, name: f.name.trim(), funcs: f.funcs.slice() });
    const wasEdit = !!f.editId;
    S.form[kind] = wasEdit ? null : { nr: '', name: '', funcs: [], err: '' }; // na toevoegen meteen klaar voor de volgende
    toast('ok', wasEdit ? 'Gewijzigd' : 'Toegevoegd', `Speler ${nr} in ${team.name}.`, 1800);
    render();
  }

  // ---------- Wedstrijd voorbereiden ----------
  function initPrep() {
    const turf = teamById(S.pick.turf) || teamsOf('turf')[0];
    const opp = teamById(S.pick.opp) || teamsOf('opp')[0];
    S.prep = {
      datum: today(), locatie: '', competitie: 'Nevobo – standaard', sets: 5, limit: 25, limitLast: 15,
      A: turf ? turf.id : null, B: opp ? opp.id : null,
      lineup: { A: defaultLineup(turf), B: defaultLineup(opp) },
      turf: { service: true, pass: true, aanval: true, blok: true, verdediging: true, setup: false, timeouts: false },
      firstServe: null, err: ''
    };
  }
  function defaultLineup(team) {
    const out = ['', '', '', '', '', ''];
    if (!team) return out;
    const nonLib = team.players.filter((p) => !p.funcs.includes('LIB')).sort((a, b) => a.nr - b.nr);
    nonLib.slice(0, 6).forEach((p, i) => { out[i] = p.id; });
    return out;
  }

  function vPrep() {
    const P = S.prep;
    const teamCard = (side) => {
      const kind = side === 'A' ? 'turf' : 'opp';
      const team = teamById(P[side]);
      const lineup = P.lineup[side];
      const players = team ? team.players.slice().sort((a, b) => a.nr - b.nr) : [];
      const sel = (idx) => `<label><span class="ta-rotpos">${idx + 1}</span>
        <select class="ta-select" data-bind="lineup" data-side="${side}" data-idx="${idx}" aria-label="Rotatiepositie ${idx + 1}">
          <option value="">–</option>${players.map((p) => `<option value="${p.id}" ${lineup[idx] === p.id ? 'selected' : ''}>${p.nr}${p.funcs.includes('LIB') ? ' L' : ''}</option>`).join('')}</select></label>`;
      const bench = players.filter((p) => !lineup.includes(p.id));
      return `<section class="card card--a${side === 'B' ? ' card--b' : ''}">
        <div class="card__head"><h2>${side === 'A' ? 'Turfteam' : 'Tegenstander'}<small style="color:var(--text-inverse)">${team ? esc(team.name) : 'Geen team gekozen'}</small></h2></div>
        <div class="card__body">
          <label class="field"><span>Team</span><select class="ta-select" data-bind="prep-team" data-side="${side}">
            ${teamsOf(kind).map((t) => `<option value="${t.id}" ${t.id === P[side] ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></label>
          <div class="field"><span>Startopstelling (rotatiepositie; 1 = serveerder)</span>
            <div class="lineup">${[3, 2, 1].map(sel).join('')}<div class="lineup-sep"></div>${[4, 5, 0].map(sel).join('')}</div></div>
          <div class="field"><span>Wisselspelers (bank)</span><div class="bench">${bench.length ? bench.map((p) => `<span class="ta-player${p.funcs.includes('LIB') ? ' is-libero' : ''}">${p.nr}</span>`).join('') : '<span class="empty">Geen</span>'}</div></div>
        </div></section>`;
    };
    const chk = (k, l) => `<label class="ta-check"><input type="checkbox" data-bind="turf" data-k="${k}" ${P.turf[k] ? 'checked' : ''}>${l}</label>`;
    const nameA = teamById(P.A) ? teamById(P.A).name : 'Turfteam';
    const nameB = teamById(P.B) ? teamById(P.B).name : 'Tegenstander';
    return `<main class="screen">${topbar(btnBack('go-teams'), 'Wedstrijd voorbereiden', btnMenu)}
      <div class="prep-grid">
        <div style="display:grid;gap:var(--space-4)">
          <section class="card"><h2>Wedstrijdgegevens</h2>
            <label class="field"><span>Datum</span><input class="ta-input" type="date" data-bind="prep" data-k="datum" value="${esc(P.datum)}"></label>
            <label class="field"><span>Locatie</span><input class="ta-input" data-bind="prep" data-k="locatie" value="${esc(P.locatie)}" placeholder="Bijv. Veghel"></label>
            <label class="field"><span>Competitie</span><input class="ta-input" data-bind="prep" data-k="competitie" value="${esc(P.competitie)}"></label>
          </section>
          <section class="card"><h2>Turfinstelling</h2><div class="checks">
            ${chk('service', 'Service')}${chk('pass', 'Pass')}${chk('aanval', 'Aanval')}${chk('blok', 'Blok')}${chk('verdediging', 'Verdediging')}${chk('setup', 'Spelverdeling')}${chk('timeouts', 'Time-outs')}</div></section>
          <section class="card"><h2>Wedstrijdopties</h2>
            <label class="field"><span>Aantal sets</span><select class="ta-select" data-bind="prep" data-k="sets"><option value="5" ${P.sets == 5 ? 'selected' : ''}>Best of 5</option><option value="3" ${P.sets == 3 ? 'selected' : ''}>Best of 3</option></select></label>
            <label class="field"><span>Puntengrens gewone sets</span><input class="ta-input" type="number" min="5" max="50" data-bind="prep" data-k="limit" value="${P.limit}"></label>
            <label class="field"><span>Puntengrens beslissende set</span><input class="ta-input" type="number" min="5" max="50" data-bind="prep" data-k="limitLast" value="${P.limitLast}"></label>
          </section>
        </div>
        ${teamCard('A')}${teamCard('B')}
      </div>
      <section class="card"><h2>Eerste service <small>Kies na de toss wie begint met serveren.</small></h2>
        <div class="serve-choice">
          <label class="radio"><input type="radio" name="fs" data-bind="firstServe" value="A" ${P.firstServe === 'A' ? 'checked' : ''}>${esc(nameA)} (Turfteam) serveert</label>
          <label class="radio"><input type="radio" name="fs" data-bind="firstServe" value="B" ${P.firstServe === 'B' ? 'checked' : ''}>${esc(nameB)} (Tegenstander) serveert</label>
        </div></section>
      ${P.err ? `<div class="ta-note ta-note--error" role="alert" style="width:100%"><span class="ta-note__tag">Nog niet klaar</span><span class="ta-note__text">${esc(P.err)}</span></div>` : ''}
      <div class="bottombar">
        <button class="ta-btn ta-btn--ghost" data-act="go-teams">${ICON.users}Teams en spelers</button>
        <button class="ta-btn ta-btn--ghost" data-act="prep-reset">${ICON.undo}Opstellingen resetten</button>
        <button class="ta-btn ta-btn--confirm" data-act="match-start">${ICON.play}Wedstrijd starten</button>
      </div></main>`;
  }

  function startMatch() {
    const P = S.prep;
    const errs = [];
    if (!P.A || !P.B) errs.push('Kies een Turfteam en een tegenstander.');
    ['A', 'B'].forEach((s) => {
      const l = P.lineup[s];
      if (l.some((x) => !x)) errs.push(`Vul alle zes rotatieposities van ${s === 'A' ? 'het Turfteam' : 'de tegenstander'} in.`);
      else if (new Set(l).size !== 6) errs.push(`Een speler staat dubbel in de opstelling van ${s === 'A' ? 'het Turfteam' : 'de tegenstander'}.`);
    });
    if (!P.firstServe) errs.push('Kies welk team de eerste service heeft.');
    if (!Object.keys(ACTIONS).some((k) => P.turf[k === 'setup' ? 'setup' : k])) errs.push('Vink minstens één turfonderdeel aan.');
    if (errs.length) { P.err = errs.join(' '); return render(); }
    const tA = teamById(P.A), tB = teamById(P.B);
    const snapTeam = (t, lineup) => ({
      teamId: t.id, name: t.name,
      players: Object.fromEntries(t.players.map((p) => [p.id, clone(p)])),
      bench: t.players.map((p) => p.id).filter((id) => !lineup.includes(id))
    });
    S.match = {
      id: nid('w'), info: { datum: P.datum, locatie: P.locatie, competitie: P.competitie, sets: Number(P.sets), limit: Number(P.limit) || 25, limitLast: Number(P.limitLast) || 15 },
      turf: clone(P.turf),
      teams: { A: snapTeam(tA, P.lineup.A), B: snapTeam(tB, P.lineup.B) },
      lineup: clone(P.lineup),
      setNo: 1, setsWon: { A: 0, B: 0 }, setScores: [], score: { A: 0, B: 0 }, serving: P.firstServe, firstServe: P.firstServe,
      rally: { no: 1, status: 'RALLY_OPEN', actions: [], proposed: null },
      libero: { A: null, B: null }, subs: { A: 0, B: 0 },
      log: [], last: null, lastPointAt: 0, setEnd: null, ended: false, startedAt: Date.now()
    };
    S.undo = [];
    S.ui.menu = null;
    S.screen = 'match';
    render();
  }

  // ---------- Wedstrijd: domeinlogica ----------
  const M = () => S.match;
  const pl = (side, id) => M().teams[side].players[id];
  const plLabel = (side, id) => { const p = pl(side, id); return p ? side + p.nr : side + '?'; };
  const server = () => M().lineup[M().serving][0];
  const isLibero = (side, id) => { const p = pl(side, id); return !!p && p.funcs.includes('LIB'); };

  function snapshot(label) { S.undo.push({ label, match: clone(M()) }); if (S.undo.length > 200) S.undo.shift(); }
  function logEvent(type, payload, summary) {
    const ev = { id: nid('e'), type, set: M().setNo, rally: M().rally.no, score: clone(M().score), payload, summary, t: Date.now(), valid: true };
    M().log.push(ev); M().last = ev; return ev;
  }

  function rotate(side) {
    const l = M().lineup[side];
    l.push(l.shift()); // speler op positie 2 schuift naar 1, enz.
    // Libero mag niet voorin: na rotatie terug naar de vervangen speler.
    const lib = M().libero[side];
    if (lib) {
      const idx = l.indexOf(lib.libId);
      if (idx !== -1 && !BACKROW.includes(idx)) {
        l[idx] = lib.outId;
        const b = M().teams[side].bench; b.splice(b.indexOf(lib.outId), 1); b.push(lib.libId);
        M().libero[side] = null;
        logEvent('libero', { side, out: lib.libId, in: lib.outId, auto: true }, `Libero ${plLabel(side, lib.libId)} eruit, ${plLabel(side, lib.outId)} terug (rotatie)`);
      }
    }
  }

  function closeRally(winner, reason) {
    const m = M();
    m.score[winner] += 1;
    const sideOut = winner !== m.serving;
    if (sideOut) { m.serving = winner; rotate(winner); }
    m.rally.status = 'RALLY_AFGEHANDELD';
    const ev = logEvent('punt', { winner, reason, sideOut }, `Punt ${teamWord(winner)}${reason ? ' (' + reason + ')' : ''}`);
    m.rally = { no: m.rally.no + 1, status: 'RALLY_OPEN', actions: [], proposed: null };
    m.lastPointAt = Date.now();
    checkSetEnd();
    return ev;
  }
  const teamWord = (side) => 'Team ' + side;

  function setLimit() { const m = M(); const decisive = m.setNo === m.info.sets; return decisive ? m.info.limitLast : m.info.limit; }
  function checkSetEnd() {
    const m = M(); const lim = setLimit();
    const { A, B } = m.score;
    if ((A >= lim || B >= lim) && Math.abs(A - B) >= 2) m.setEnd = { winner: A > B ? 'A' : 'B' };
    else m.setEnd = null;
  }

  function confirmSet() {
    snapshot('Set bevestigen');
    const m = M(); const w = m.setEnd.winner;
    m.setsWon[w] += 1; m.setScores.push({ set: m.setNo, A: m.score.A, B: m.score.B });
    logEvent('set', { winner: w, A: m.score.A, B: m.score.B }, `Set ${m.setNo} naar ${teamWord(w)}: ${m.score.A}–${m.score.B}`);
    m.setEnd = null;
    const need = Math.ceil(m.info.sets / 2);
    if (m.setsWon[w] >= need) {
      m.ended = true;
      logEvent('einde', { winner: w }, `Wedstrijd gewonnen door ${m.teams[w].name} (${m.setsWon.A}–${m.setsWon.B})`);
      S.ui.dialog = { type: 'ended' };
    } else {
      m.setNo += 1; m.score = { A: 0, B: 0 };
      m.rally = { no: m.rally.no + 1, status: 'RALLY_OPEN', actions: [], proposed: null };
      S.ui.dialog = { type: 'newset', serve: null };
    }
    S.ui.menu = null;
  }

  function pressPoint(side) {
    const m = M();
    if (m.ended) return;
    if (m.setEnd) { toast('warn', 'Set voorbij', 'Bevestig eerst het einde van de set, of maak het laatste punt ongedaan.'); return render(); }
    if (m.rally.proposed) {
      // Hergebruik de voorgestelde uitkomst; geen extra punt.
      snapshot('Punt ' + side);
      const reason = m.rally.proposed.winner === side ? m.rally.proposed.reason : 'correctie';
      closeRally(side, reason);
      S.ui.menu = null; return render();
    }
    if (Date.now() - m.lastPointAt < 2500 && m.rally.actions.length === 0) {
      S.ui.dialog = { type: 'double', side }; return render();
    }
    snapshot('Punt ' + side);
    closeRally(side, '');
    S.ui.menu = null;
    render();
  }

  function registerAction() {
    const mn = S.ui.menu; const m = M();
    if (!mn.type) { mn.err = 'Kies een actie.'; return render(); }
    if (!mn.rating) { mn.err = 'Kies een beoordeling.'; return render(); }
    snapshot('Actie');
    const a = { id: nid('a'), side: mn.side, pid: mn.pid, type: mn.type, rating: mn.rating, loc: mn.loc || null, t: Date.now() };
    m.rally.actions.push(a);
    const ratingLabel = ACTIONS[a.type].ratings.find((r) => r[0] === a.rating)[1].toLowerCase();
    const summary = `${plLabel(a.side, a.pid)} ${ACTIONS[a.type].label.toLowerCase()} (${ratingLabel})${a.loc ? ' → ' + LOCS[a.loc] : ''}`;
    logEvent('actie', a, summary);
    S.ui.menu = null;
    if (a.type === 'service' && a.rating === 'fout') {
      closeRally(other(a.side), 'servicefout ' + plLabel(a.side, a.pid));
    } else if ((a.type === 'service' && a.rating === 'ace') || (a.type === 'aanval' && a.rating === 'punt') || (a.type === 'blok' && a.rating === 'punt')) {
      const reason = { service: 'ace', aanval: 'aanvalspunt', blok: 'blokpunt' }[a.type] + ' ' + plLabel(a.side, a.pid);
      m.rally.status = 'UITKOMST_VOORGESTELD';
      m.rally.proposed = { winner: a.side, reason };
    }
    render();
  }

  function setService(side) {
    const m = M(); if (m.serving === side) return;
    snapshot('Service ' + side);
    m.serving = side;
    logEvent('service', { side, manual: true }, `Service gecorrigeerd naar ${teamWord(side)} (geen punt, geen rotatie)`);
    render();
  }

  function undo() {
    const u = S.undo.pop();
    if (!u) { toast('warn', 'Ongedaan', 'Er is niets om ongedaan te maken.'); return render(); }
    S.match = u.match; S.ui.menu = null; S.ui.dialog = null;
    toast('ok', 'Ongedaan', `${u.label} is teruggedraaid. Stand ${S.match.score.A}–${S.match.score.B}.`, 2400);
    render();
  }

  // ---------- Wedstrijd: weergave ----------
  function vMatch() {
    const m = M();
    const tile = (side, idx) => {
      const id = m.lineup[side][idx]; const p = pl(side, id);
      const sel = S.ui.menu && S.ui.menu.side === side && S.ui.menu.pid === id;
      const serv = side === m.serving && idx === 0;
      const lib = isLibero(side, id);
      const nm = side === 'A' && p.name ? `<small>${esc(p.name.split(' ')[0])}</small>` : '';
      return `<button class="ta-player${sel ? ' is-selected' : ''}${lib ? ' is-libero' : ''}" data-act="tap-player" data-side="${side}" data-id="${id}"
        aria-label="Speler ${side}${p.nr}${serv ? ', serveert' : ''}${lib ? ', libero' : ''}">${nm ? `<span>${p.nr}${nm}</span>` : p.nr}${lib ? '<span class="lib-tag">L</span>' : ''}${serv ? '<span class="ta-ball" aria-hidden="true"></span>' : ''}</button>`;
    };
    const loc = S.ui.menu ? S.ui.menu.loc : null;
    const zone = (k, txt) => `<button class="ta-zone${loc === k ? ' is-loc' : ''}" data-act="zone" data-loc="${k}">${txt}</button>`;
    const back = (s) => `<div class="ta-court__back" style="grid-row:${s === 'B' ? 1 : 5}">${zone('achter' + s + '-l', 'Uit achter links')}${zone('achter' + s + '-m', 'Uit achter midden')}${zone('achter' + s + '-r', 'Uit achter rechts')}</div>`;
    const set = m.setNo; const lim = setLimit();
    const last = m.last;
    let lastHtml;
    if (m.rally.proposed) {
      const w = m.rally.proposed.winner;
      lastHtml = `<div class="ta-note ta-note--warn"><span class="ta-note__tag">Voorstel</span><span class="ta-note__text">Punt ${teamWord(w)} – ${esc(m.rally.proposed.reason)}. Bevestig de rally-uitkomst.</span>
        <span class="ta-note__actions"><button class="ta-btn ta-btn--sm ta-btn--ghost" data-act="proposal-no">Rally loopt door</button><button class="ta-btn ta-btn--sm ta-btn--confirm" data-act="proposal-yes">Punt ${w}</button></span></div>`;
    } else if (m.setEnd) {
      lastHtml = `<div class="ta-note ta-note--warn"><span class="ta-note__tag">Set ${set}</span><span class="ta-note__text">Set kan voorbij zijn: ${m.score.A}–${m.score.B} voor ${teamWord(m.setEnd.winner)}.</span>
        <span class="ta-note__actions"><button class="ta-btn ta-btn--sm ta-btn--ghost" data-act="undo">Ongedaan</button><button class="ta-btn ta-btn--sm ta-btn--confirm" data-act="set-confirm">Set bevestigen</button></span></div>`;
    } else {
      const ral = m.rally.actions.map((a) => `${plLabel(a.side, a.pid)} ${ACTIONS[a.type].label.toLowerCase()} (${ACTIONS[a.type].ratings.find((r) => r[0] === a.rating)[1].toLowerCase()})${a.loc ? ' → ' + LOCS[a.loc].toLowerCase() : ''}`).join(' → ');
      const tagCls = last && last.type === 'punt' ? (last.payload.winner === 'A' ? 'is-a' : 'is-b') : 'is-muted';
      const tag = last ? (last.type === 'punt' ? `Punt ${last.payload.winner}` : 'Laatste') : 'Rally ' + m.rally.no;
      const text = ral ? 'Rally loopt: ' + ral : (last ? last.summary : `Set ${set} begint. ${teamWord(m.serving)} serveert (${plLabel(m.serving, server())}). Tik een speler aan om een actie te turven.`);
      lastHtml = `<div class="ta-note"><span class="ta-note__tag ${ral ? 'is-muted' : tagCls}">${esc(ral ? 'Rally ' + m.rally.no : tag)}</span><span class="ta-note__text">${esc(text)}</span></div>`;
    }
    return `<main class="screen match">
      ${topbar(btnMenu, '', `<span class="status-pill">${m.ended ? 'Wedstrijd afgelopen' : 'Wedstrijd actief'} <span>set ${set} · tot ${lim}</span></span>`)}
      <div class="ta-score">
        <div class="ta-score__team">Team A<span>${esc(m.teams.A.name)}</span></div>
        <div class="ta-score__box">${m.serving === 'A' ? '<span class="ta-ball" aria-label="Team A serveert"></span>' : ''}${m.score.A}</div>
        <div class="ta-score__mid"><div class="ta-score__set">Set ${set}</div><div class="ta-score__sets">Sets ${m.setsWon.A} – ${m.setsWon.B}</div></div>
        <div class="ta-score__box">${m.serving === 'B' ? '<span class="ta-ball" aria-label="Team B serveert"></span>' : ''}${m.score.B}</div>
        <div class="ta-score__team ta-score__team--b">Team B<span>${esc(m.teams.B.name)}</span></div>
      </div>
      <div class="match-body${S.ui.menu ? ' has-menu' : ''}">
        ${S.ui.menu ? vActionMenu() : ''}
        <div class="ta-court" role="group" aria-label="Speelveld">
          ${back('B')}
          <div class="ta-court__side" style="grid-column:1;grid-row:2 / span 3">${zone('uit-l', 'Uit links')}</div>
          <div class="ta-half" style="grid-row:2" data-act="zone" data-loc="veld-B" aria-label="Speelhelft tegenstander">${ORDER_B.map((i) => tile('B', i)).join('')}</div>
          <div class="ta-court__side" style="grid-column:3;grid-row:2 / span 3">${zone('uit-r', 'Uit rechts')}</div>
          <button class="ta-net${loc === 'net' ? ' is-loc' : ''}" style="grid-row:3;border:0;cursor:pointer" data-act="zone" data-loc="net">NET</button>
          <div class="ta-half" style="grid-row:4" data-act="zone" data-loc="veld-A" aria-label="Speelhelft Turfteam">${ORDER_A.map((i) => tile('A', i)).join('')}</div>
          ${back('A')}
        </div>
      </div>
      <div class="lastbar">${lastHtml}</div>
      <div class="toolbar">
        <div class="tool-group"><span class="tool-group__label">Punt</span>
          <button class="ta-btn" data-act="point" data-side="A" ${m.ended ? 'disabled' : ''}>${ICON.plus}Punt A</button>
          <button class="ta-btn ta-btn--b" data-act="point" data-side="B" ${m.ended ? 'disabled' : ''}>${ICON.plus}Punt B</button></div>
        <div class="tool-group"><span class="tool-group__label">Service</span>
          <button class="ta-btn ta-btn--sm${m.serving === 'A' ? ' is-on' : ''}" data-act="serve" data-side="A" aria-pressed="${m.serving === 'A'}">A</button>
          <button class="ta-btn ta-btn--sm ta-btn--b${m.serving === 'B' ? ' is-on' : ''}" data-act="serve" data-side="B" aria-pressed="${m.serving === 'B'}">B</button></div>
        <button class="ta-btn ta-btn--tool" data-act="sub" ${m.ended ? 'disabled' : ''}>${ICON.swap}Wissel</button>
        <button class="ta-btn ta-btn--tool" data-act="libero" ${m.ended ? 'disabled' : ''}>${ICON.shirt}Libero</button>
        ${m.turf.timeouts ? `<button class="ta-btn ta-btn--tool" data-act="timeout" ${m.ended ? 'disabled' : ''}>${ICON.clock}Time-out</button>` : ''}
        <button class="ta-btn ta-btn--tool" data-act="undo" ${S.undo.length ? '' : 'disabled'}>${ICON.undo}Ongedaan</button>
        <button class="ta-btn ta-btn--tool" data-act="go-stats">${ICON.chart}Statistieken</button>
        <button class="ta-btn ta-btn--save" data-act="save">${ICON.save}Opslaan</button>
      </div>
    </main>`;
  }

  function vActionMenu() {
    const mn = S.ui.menu; const m = M();
    const p = pl(mn.side, mn.pid);
    const isServer = mn.side === m.serving && m.lineup[mn.side][0] === mn.pid;
    const types = ACTION_ORDER.filter((k) => m.turf[k] && (k !== 'service' || isServer));
    const ratings = mn.type ? ACTIONS[mn.type].ratings : [];
    return `<div class="ta-menu" role="dialog" aria-label="Speler ${mn.side}${p.nr}">
      <div class="ta-menu__head${mn.side === 'B' ? ' ta-menu__head--b' : ''}">Speler ${mn.side}${p.nr}${mn.type ? ' – ' + ACTIONS[mn.type].label : ''}
        <button class="ta-btn ta-btn--icon" data-act="menu-close" aria-label="Annuleren">${ICON.x}</button></div>
      <div class="ta-menu__body">
        <div><div class="ta-label">Actie</div>
          ${types.length ? `<select class="ta-select" data-bind="menu-type"><option value="">Kies actie…</option>${types.map((k) => `<option value="${k}" ${mn.type === k ? 'selected' : ''}>${ACTIONS[k].label}</option>`).join('')}</select>`
            : '<div class="ta-label">Geen turfonderdelen ingeschakeld voor deze speler.</div>'}</div>
        ${mn.type ? `<div><div class="ta-label">Beoordeling</div><div class="ta-seg" role="radiogroup">${ratings.map(([k, l]) => {
          const cls = ['goed', 'punt', 'ace', 'in'].includes(k) ? 'goed' : (k === 'fout' ? 'fout' : '');
          return `<label class="${cls}"><input type="radio" name="rating" data-bind="menu-rating" value="${k}" ${mn.rating === k ? 'checked' : ''}>${l}</label>`;
        }).join('')}</div></div>
        <div><div class="ta-label">Ballocatie (optioneel; of tik een zone aan)</div>
          <select class="ta-select" data-bind="menu-loc"><option value="">Geen</option>${Object.entries(LOCS).map(([k, l]) => `<option value="${k}" ${mn.loc === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>` : ''}
        ${mn.err ? `<div class="err" role="alert">${esc(mn.err)}</div>` : ''}
        <button class="ta-btn ta-btn--confirm" data-act="menu-register" ${mn.type ? '' : 'disabled'}>Registreren</button>
      </div></div>`;
  }

  // ---------- Dialogen ----------
  function vDialog() {
    const d = S.ui.dialog; const m = M();
    const wrap = (title, body, foot, b) => `<div class="overlay" data-act="overlay"><div class="dialog" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="dialog__head${b ? ' dialog__head--b' : ''}">${esc(title)}<button class="ta-btn ta-btn--icon" style="box-shadow:none;background:transparent" data-act="dlg-close" aria-label="Sluiten">${ICON.x}</button></div>
      <div class="dialog__body">${body}</div><div class="dialog__foot">${foot}</div></div></div>`;
    const tabs = (side) => `<div class="tabs"><button class="ta-btn ta-btn--sm${side === 'A' ? ' is-on' : ''}" data-act="dlg-side" data-side="A">Team A · ${esc(m.teams.A.name)}</button>
      <button class="ta-btn ta-btn--sm ta-btn--b${side === 'B' ? ' is-on' : ''}" data-act="dlg-side" data-side="B">Team B · ${esc(m.teams.B.name)}</button></div>`;
    const pick = (ids, side, act, cur) => ids.length ? `<div class="pick">${ids.map((id) => `<button class="ta-player${cur === id ? ' is-selected' : ''}${isLibero(side, id) ? ' is-libero' : ''}" data-act="${act}" data-id="${id}">${pl(side, id).nr}</button>`).join('')}</div>` : '<p>Geen spelers beschikbaar.</p>';

    if (d.type === 'sub') {
      const libOnCourt = m.libero[d.side] ? m.libero[d.side].libId : null;
      const field = m.lineup[d.side].filter((id) => id !== libOnCourt);
      const bench = m.teams[d.side].bench.filter((id) => !isLibero(d.side, id) && !(m.libero[d.side] && m.libero[d.side].outId === id));
      const body = `${tabs(d.side)}<div><div class="ta-label ta-label--dark">Speler uit (veld)</div>${pick(field, d.side, 'sub-out', d.out)}</div>
        <div><div class="ta-label ta-label--dark">Speler in (bank)</div>${pick(bench, d.side, 'sub-in', d.in)}</div>
        <p>Wissels in deze set voor ${teamWord(d.side)}: ${m.subs[d.side]}. Er is nog geen regelcontrole; de wissel wordt geregistreerd zoals ingevoerd.</p>`;
      return wrap('Wissel', body, `<button class="ta-btn ta-btn--sm ta-btn--ghost" data-act="dlg-close">Terug</button><button class="ta-btn ta-btn--sm ta-btn--confirm" data-act="sub-ok" ${d.out && d.in ? '' : 'disabled'}>Wissel bevestigen</button>`, d.side === 'B');
    }
    if (d.type === 'libero') {
      const cur = m.libero[d.side];
      let body = tabs(d.side);
      let foot = '<button class="ta-btn ta-btn--sm ta-btn--ghost" data-act="dlg-close">Terug</button>';
      if (cur) {
        body += `<p>Libero ${plLabel(d.side, cur.libId)} staat in het veld voor ${plLabel(d.side, cur.outId)}.</p>`;
        foot += `<button class="ta-btn ta-btn--sm ta-btn--confirm" data-act="lib-out">${plLabel(d.side, cur.outId)} terug in het veld</button>`;
      } else {
        const libs = m.teams[d.side].bench.filter((id) => isLibero(d.side, id));
        const back = BACKROW.map((i) => m.lineup[d.side][i]).filter((id) => !(d.side === m.serving && m.lineup[d.side][0] === id));
        body += libs.length ? `<div><div class="ta-label ta-label--dark">Libero</div>${pick(libs, d.side, 'lib-pick', d.lib)}</div>
          <div><div class="ta-label ta-label--dark">Vervangt (achterin, niet de serveerder)</div>${pick(back, d.side, 'lib-for', d.for)}</div>
          <p>Een liberovervanging telt niet als gewone wissel. De libero kan ook op de bank blijven: kies dan Terug.</p>`
          : `<p>Dit team heeft geen speler met functie LIB op de bank. Geef een speler de functie LIB bij Teams en spelers.</p>`;
        foot += `<button class="ta-btn ta-btn--sm ta-btn--confirm" data-act="lib-in" ${d.lib && d.for ? '' : 'disabled'}>Libero erin</button>`;
      }
      return wrap('Libero', body, foot, d.side === 'B');
    }
    if (d.type === 'double') {
      return wrap('Nog een punt?', `<p>Er is net een punt aan ${teamWord(M().last && M().last.payload ? M().last.payload.winner : d.side)} gegeven. Is dit een nieuwe rally voor ${teamWord(d.side)}?</p>`,
        `<button class="ta-btn ta-btn--sm ta-btn--ghost" data-act="dlg-close">Nee, terug</button><button class="ta-btn ta-btn--sm ta-btn--confirm" data-act="double-yes" data-side="${d.side}">Ja, nieuw punt ${d.side}</button>`);
    }
    if (d.type === 'newset') {
      return wrap(`Set ${m.setNo}`, `<p>Set ${m.setNo - 1} is afgesloten (${m.setScores[m.setScores.length - 1].A}–${m.setScores[m.setScores.length - 1].B}). De opstellingen blijven zoals ze nu staan; pas ze aan met Wissel als dat nodig is.</p>
        <div class="ta-label ta-label--dark">Wie serveert als eerste in set ${m.setNo}?</div>
        <div class="serve-choice"><label class="radio"><input type="radio" name="ns" data-bind="newset-serve" value="A" ${d.serve === 'A' ? 'checked' : ''}>Team A · ${esc(m.teams.A.name)}</label>
        <label class="radio"><input type="radio" name="ns" data-bind="newset-serve" value="B" ${d.serve === 'B' ? 'checked' : ''}>Team B · ${esc(m.teams.B.name)}</label></div>`,
        `<button class="ta-btn ta-btn--sm ta-btn--confirm" data-act="newset-ok" ${d.serve ? '' : 'disabled'}>Set ${m.setNo} starten</button>`);
    }
    if (d.type === 'ended') {
      const w = m.setsWon.A > m.setsWon.B ? 'A' : 'B';
      return wrap('Wedstrijd afgelopen', `<p><strong>${esc(m.teams[w].name)}</strong> wint met ${m.setsWon[w]}–${m.setsWon[other(w)]} in sets.</p>
        <div class="sets-line">${m.setScores.map((s) => `<span>Set ${s.set}: ${s.A}–${s.B}</span>`).join('')}</div>
        <p>Let op: in deze versie wordt de wedstrijd niet bewaard. Na herladen van de pagina is hij weg.</p>`,
        `<button class="ta-btn ta-btn--sm ta-btn--ghost" data-act="undo">Ongedaan</button><button class="ta-btn ta-btn--sm" data-act="go-stats">Statistieken</button>`);
    }
    return '';
  }

  // ---------- Statistieken ----------
  function vStats() {
    const m = M();
    if (!m) return `<main class="screen">${topbar(btnBack('go-start'), 'Statistieken', '')}<p class="empty">Nog geen wedstrijd.</p></main>`;
    const valid = m.log.filter((e) => e.type === 'actie');
    const team = (side) => {
      const ids = Object.keys(m.teams[side].players);
      const rows = ids.map((id) => {
        const acts = valid.filter((e) => e.payload.side === side && e.payload.pid === id).map((e) => e.payload);
        return { p: pl(side, id), acts };
      }).filter((r) => r.acts.length || m.lineup[side].includes(r.p.id)).sort((a, b) => a.p.nr - b.p.nr);
      const cell = (acts, type) => {
        const of = acts.filter((a) => a.type === type);
        if (!of.length) return '<span class="z">–</span>';
        const parts = ACTIONS[type].ratings.map(([k, l]) => { const n = of.filter((a) => a.rating === k).length; return n ? `${n} ${l.toLowerCase()}` : ''; }).filter(Boolean);
        return `<strong>${of.length}</strong> <span class="z">(${parts.join(', ')})</span>`;
      };
      const types = ACTION_ORDER.filter((k) => m.turf[k]);
      return `<section class="card"><h2>${teamWord(side)} · ${esc(m.teams[side].name)}<small>Punten deze set: ${m.score[side]} · sets gewonnen: ${m.setsWon[side]}</small></h2>
        <div style="overflow-x:auto"><table class="stat-table"><thead><tr><th>Nr.</th>${types.map((t) => `<th>${ACTIONS[t].label}</th>`).join('')}</tr></thead>
        <tbody>${rows.map((r) => `<tr><td>${r.p.nr}</td>${types.map((t) => `<td>${cell(r.acts, t)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
    };
    const points = m.log.filter((e) => e.type === 'punt');
    return `<main class="screen">${topbar(btnBack(m.ended ? 'go-start' : 'go-match'), 'Statistieken', btnMenu)}
      <div class="stats">
        <section class="card"><h2>Stand<small>${esc(m.info.competitie)} · ${esc(m.info.datum)}${m.info.locatie ? ' · ' + esc(m.info.locatie) : ''}</small></h2>
          <div class="sets-line">${m.setScores.map((s) => `<span>Set ${s.set}: ${s.A}–${s.B}</span>`).join('')}${m.ended ? '' : `<span>Set ${m.setNo} (bezig): ${m.score.A}–${m.score.B}</span>`}</div>
          <p class="empty" style="margin:0">${points.length} rally's met punt geregistreerd, ${valid.length} speleracties. Statistieken komen uit hetzelfde gebeurtenissenlog als de score.</p></section>
        ${team('A')}${team('B')}
      </div></main>`;
  }

  // ---------- Gebeurtenissen ----------
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const act = el.dataset.act;
    // Klik op de achtergrond van een overlay sluit hem niet per ongeluk: alleen expliciete knoppen.
    if (act === 'overlay' || (act === 'zone' && el.classList.contains('ta-half') && e.target.closest('.ta-player'))) return;
    const kind = el.dataset.kind; const side = el.dataset.side; const id = el.dataset.id;
    const m = S.match;
    switch (act) {
      case 'noop': return;
      case 'go-start': S.screen = 'start'; S.ui.menu = null; break;
      case 'go-teams': S.screen = 'teams'; break;
      case 'go-prep': initPrep(); S.screen = 'prep'; break;
      case 'go-match': if (m) { S.screen = 'match'; S.ui.dialog = m.ended ? S.ui.dialog : null; } break;
      case 'go-stats': S.ui.dialog = null; S.ui.menu = null; S.screen = 'stats'; break;

      case 'team-new': S.newTeam[kind] = { name: '', err: '' }; break;
      case 'team-cancel': S.newTeam[kind] = null; break;
      case 'team-save': {
        const nt = S.newTeam[kind]; const name = nt.name.trim();
        if (!name) { nt.err = 'Vul een teamnaam in.'; break; }
        if (teamsOf(kind).some((t) => t.name.toLowerCase() === name.toLowerCase())) { nt.err = 'Dit team bestaat al.'; break; }
        const t = { id: nid('t'), name, kind, players: [] };
        S.teams.push(t); S.pick[kind] = t.id; S.newTeam[kind] = null; S.form[kind] = { nr: '', name: '', funcs: [], err: '' };
        toast('ok', 'Team toegevoegd', `${name} staat in de lijst. Let op: nog niet bewaard na herladen.`);
        break;
      }
      case 'p-add': S.form[kind] = { nr: '', name: '', funcs: [], err: '' }; break;
      case 'p-edit': { const p = teamById(S.pick[kind]).players.find((x) => x.id === id); S.form[kind] = { editId: id, nr: String(p.nr), name: p.name, funcs: p.funcs.slice(), err: '' }; break; }
      case 'p-del': {
        const t = teamById(S.pick[kind]); const p = t.players.find((x) => x.id === id);
        if (window.confirm(`Speler ${p.nr}${p.name ? ' (' + p.name + ')' : ''} verwijderen uit ${t.name}?`)) { t.players = t.players.filter((x) => x.id !== id); }
        break;
      }
      case 'pf-func': { const f = S.form[kind]; const fn = el.dataset.f; f.funcs = f.funcs.includes(fn) ? f.funcs.filter((x) => x !== fn) : f.funcs.concat(fn); break; }
      case 'pf-cancel': S.form[kind] = null; break;

      case 'prep-reset': { const P = S.prep; P.lineup = { A: defaultLineup(teamById(P.A)), B: defaultLineup(teamById(P.B)) }; P.err = ''; break; }
      case 'match-start': return startMatch();

      case 'tap-player': {
        if (m.ended) break;
        if (S.ui.menu && S.ui.menu.side === side && S.ui.menu.pid === id) { S.ui.menu = null; break; }
        const isServer = side === m.serving && m.lineup[side][0] === id;
        S.ui.menu = { side, pid: id, type: isServer && m.turf.service && m.rally.actions.length === 0 ? 'service' : '', rating: '', loc: '', err: '' };
        break;
      }
      case 'zone': if (S.ui.menu) { S.ui.menu.loc = S.ui.menu.loc === el.dataset.loc ? '' : el.dataset.loc; } else return; break;
      case 'menu-close': S.ui.menu = null; break;
      case 'menu-register': return registerAction();
      case 'proposal-yes': snapshot('Voorstel bevestigd'); closeRally(m.rally.proposed.winner, m.rally.proposed.reason); break;
      case 'proposal-no': snapshot('Voorstel afgewezen'); m.rally.proposed = null; m.rally.status = 'RALLY_OPEN'; break;
      case 'set-confirm': confirmSet(); break;
      case 'point': return pressPoint(side);
      case 'double-yes': S.ui.dialog = null; snapshot('Punt ' + side); closeRally(side, ''); break;
      case 'serve': return setService(side);
      case 'undo': return undo();
      case 'save': toast('warn', 'Niet opgeslagen', 'Opslaan zit nog niet in deze versie. De wedstrijd staat alleen in dit tabblad; herladen wist alles.', 4500); break;
      case 'timeout': snapshot('Time-out'); logEvent('timeout', {}, `Time-out (set ${m.setNo}, ${m.score.A}–${m.score.B})`); toast('ok', 'Time-out', 'Time-out geregistreerd.', 1800); break;

      case 'sub': S.ui.menu = null; S.ui.dialog = { type: 'sub', side: 'A', out: null, in: null }; break;
      case 'libero': S.ui.menu = null; S.ui.dialog = { type: 'libero', side: 'A', lib: null, for: null }; break;
      case 'dlg-side': S.ui.dialog = Object.assign({}, S.ui.dialog, { side, out: null, in: null, lib: null, for: null }); break;
      case 'dlg-close': S.ui.dialog = null; break;
      case 'sub-out': S.ui.dialog.out = id; break;
      case 'sub-in': S.ui.dialog.in = id; break;
      case 'sub-ok': {
        const d = S.ui.dialog; snapshot('Wissel');
        const l = m.lineup[d.side]; l[l.indexOf(d.out)] = d.in;
        const b = m.teams[d.side].bench; b.splice(b.indexOf(d.in), 1); b.push(d.out);
        m.subs[d.side] += 1;
        logEvent('wissel', { side: d.side, out: d.out, in: d.in }, `Wissel ${teamWord(d.side)}: ${plLabel(d.side, d.out)} eruit, ${plLabel(d.side, d.in)} erin`);
        S.ui.dialog = null; break;
      }
      case 'lib-pick': S.ui.dialog.lib = id; break;
      case 'lib-for': S.ui.dialog.for = id; break;
      case 'lib-in': {
        const d = S.ui.dialog; snapshot('Libero erin');
        const l = m.lineup[d.side]; l[l.indexOf(d.for)] = d.lib;
        const b = m.teams[d.side].bench; b.splice(b.indexOf(d.lib), 1); b.push(d.for);
        m.libero[d.side] = { libId: d.lib, outId: d.for };
        logEvent('libero', { side: d.side, in: d.lib, out: d.for }, `Libero ${plLabel(d.side, d.lib)} erin voor ${plLabel(d.side, d.for)}`);
        S.ui.dialog = null; break;
      }
      case 'lib-out': {
        const d = S.ui.dialog; const cur = m.libero[d.side]; snapshot('Libero eruit');
        const l = m.lineup[d.side]; l[l.indexOf(cur.libId)] = cur.outId;
        const b = m.teams[d.side].bench; b.splice(b.indexOf(cur.outId), 1); b.push(cur.libId);
        m.libero[d.side] = null;
        logEvent('libero', { side: d.side, in: cur.outId, out: cur.libId }, `Libero ${plLabel(d.side, cur.libId)} eruit, ${plLabel(d.side, cur.outId)} terug`);
        S.ui.dialog = null; break;
      }
      case 'newset-ok': {
        const d = S.ui.dialog; m.serving = d.serve; m.lastPointAt = 0;
        logEvent('set-start', { serve: d.serve }, `Set ${m.setNo} begint, ${teamWord(d.serve)} serveert`);
        S.ui.dialog = null; break;
      }
      default: return;
    }
    render();
  });

  // Invoer die geen nieuwe weergave nodig heeft (anders verspringt de cursor).
  document.addEventListener('input', (e) => {
    const el = e.target; const b = el.dataset.bind; if (!b) return;
    const kind = el.dataset.kind;
    if (b === 'newteam') S.newTeam[kind].name = el.value;
    else if (b === 'pf-nr') S.form[kind].nr = el.value;
    else if (b === 'pf-name') S.form[kind].name = el.value;
    else if (b === 'prep' && el.tagName === 'INPUT') S.prep[el.dataset.k] = el.value;
  });

  document.addEventListener('change', (e) => {
    const el = e.target; const b = el.dataset.bind; const act = el.dataset.act;
    if (act === 'team-pick') { S.pick[el.dataset.kind] = el.value; S.form[el.dataset.kind] = null; return render(); }
    if (!b) return;
    const P = S.prep;
    switch (b) {
      case 'prep': P[el.dataset.k] = el.value; if (el.tagName === 'SELECT') render(); return;
      case 'prep-team': P[el.dataset.side] = el.value; P.lineup[el.dataset.side] = defaultLineup(teamById(el.value)); break;
      case 'lineup': {
        const side = el.dataset.side; const idx = Number(el.dataset.idx); const l = P.lineup[side];
        const prev = l.indexOf(el.value);
        if (el.value && prev !== -1 && prev !== idx) l[prev] = l[idx]; // wisselt van plek in plaats van dubbel
        l[idx] = el.value; P.err = ''; break;
      }
      case 'turf': P.turf[el.dataset.k] = el.checked; return;
      case 'firstServe': P.firstServe = el.value; P.err = ''; break;
      case 'menu-type': S.ui.menu.type = el.value; S.ui.menu.rating = ''; S.ui.menu.err = ''; break;
      case 'menu-rating': S.ui.menu.rating = el.value; S.ui.menu.err = ''; break;
      case 'menu-loc': S.ui.menu.loc = el.value; break;
      case 'newset-serve': S.ui.dialog.serve = el.value; break;
      default: return;
    }
    render();
  });

  document.addEventListener('submit', (e) => {
    const f = e.target.closest('[data-form="player"]'); if (!f) return;
    e.preventDefault(); savePlayer(f.dataset.kind);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.dataset && e.target.dataset.bind === 'newteam') { e.preventDefault(); e.target.closest('.newteam').querySelector('[data-act="team-save"]').click(); }
    if (e.key === 'Escape') { if (S.ui.dialog && S.ui.dialog.type !== 'newset' && S.ui.dialog.type !== 'ended') { S.ui.dialog = null; render(); } else if (S.ui.menu) { S.ui.menu = null; render(); } }
  });
  window.addEventListener('beforeunload', (e) => { if (S.match && !S.match.ended) { e.preventDefault(); e.returnValue = ''; } });

  seed();
  render();
  window.__turf = S; // voor testen in de browserconsole
})();
