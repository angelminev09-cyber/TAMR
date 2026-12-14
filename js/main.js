/* =========================================================
   T.A.M.R. – интерактивност
   Регистрацията и входът са само визуални (няма сървър).
   ========================================================= */
(function () {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* =======================================================
     1. КАРТА НА МАРШРУТА (SVG)
     ======================================================= */
  const SVG_NS = 'http://www.w3.org/2000/svg';
  // Проекция: дължина/ширина -> пиксели (еднакъв мащаб по x и y)
  const P = (lon, lat) => [(lon - 23.0) * 268, (42.85 - lat) * 360];
  const KM = 360 / 111; // пиксела за 1 км

  const DAYS = [
    { n: 1, color: '#e4572e', title: 'София → Цепина → Червената скала → Цигов чарк',
      pts: [[23.32, 42.70], [23.55, 42.5], [23.85, 42.32], [24.0, 42.15], [24.10, 42.05], [24.25, 42.0], [24.37, 41.95], [24.28, 41.975], [24.20, 41.98]] },
    { n: 2, color: '#f29e00', title: 'Цигов чарк → яз. Въча → Триградско ждрело → Триград',
      pts: [[24.20, 41.98], [24.35, 41.94], [24.45, 41.85], [24.42, 41.72], [24.38, 41.64], [24.38, 41.60]] },
    { n: 3, color: '#17a398', title: 'Триград → Широка лъка → Пампорово',
      pts: [[24.38, 41.60], [24.47, 41.63], [24.58, 41.68], [24.69, 41.65]] },
    { n: 4, color: '#7b4fc2', title: 'Пампорово → Смолян → Изворите на Арда → Пампорово',
      pts: [[24.69, 41.65], [24.70, 41.58], [24.66, 41.50], [24.61, 41.45]] },
    { n: 5, color: '#d6336c', title: 'Пампорово → Момчилград → Татул → Кърджали',
      pts: [[24.69, 41.65], [24.95, 41.62], [25.15, 41.57], [25.41, 41.53], [25.53, 41.55], [25.47, 41.61], [25.37, 41.65]] },
    { n: 6, color: '#1d6fb8', title: 'Кърджали → Перперикон → Белинташ → Асеновград',
      pts: [[25.37, 41.65], [25.46, 41.72], [25.25, 41.80], [25.10, 41.85], [24.97, 41.88], [24.92, 41.95], [24.87, 42.01]] },
    { n: 7, color: '#5d4037', title: 'Асеновград → Чудните мостове → Пловдив → София',
      pts: [[24.87, 42.01], [24.75, 41.94], [24.60, 41.82], [24.69, 41.96], [24.75, 42.08], [24.75, 42.15], [24.33, 42.23], [23.9, 42.44], [23.55, 42.62], [23.32, 42.70]] }
  ];

  // Основни обекти (номерата са по реда в програмата)
  const SITES = [
    { n: 1, type: 'hist', name: 'Крепост Цепина', day: 1, at: [24.10, 42.05], lbl: [0, -17, 'middle'], info: '1136 м н.в., край с. Дорково' },
    { n: 2, type: 'geo', name: 'Червената скала', day: 1, at: [24.37, 41.95], lbl: [15, 4, 'start'], info: '1400 м н.в., над с. Равногор' },
    { n: 3, type: 'geo', name: 'Триградско ждрело', day: 2, at: [24.38, 41.64], lbl: [-14, -8, 'end'], info: 'Мраморни стени над 300 м' },
    { n: 4, type: 'geo', name: 'Изворите на р. Арда', day: 4, at: [24.61, 41.45], lbl: [-15, 5, 'end'], info: '1455 м н.в., край с. Арда' },
    { n: 5, type: 'hist', name: 'Татул', day: 5, at: [25.53, 41.55], lbl: [0, 27, 'middle'], info: 'Тракийско светилище, ~4000 г.' },
    { n: 6, type: 'hist', name: 'Перперикон', day: 6, at: [25.46, 41.72], lbl: [0, -16, 'middle'], info: 'Древен скален град, 470 м н.в.' },
    { n: 7, type: 'hist', name: 'Белинташ', day: 6, at: [24.97, 41.88], lbl: [15, 4, 'start'], info: 'Тракийско светилище, 1225 м н.в.' },
    { n: 8, type: 'geo', name: 'Чудните мостове', day: 7, at: [24.60, 41.82], lbl: [-15, 4, 'end'], info: 'Мраморни арки до 45 м, 1450 м н.в.' }
  ];

  const HOTELS = [
    { name: 'Цигов чарк', night: 'Нощувка 1 · Спа хотел „Парадайс“', at: [24.20, 41.98], lbl: [-13, 5, 'end'] },
    { name: 'Триград', night: 'Нощувка 2 · Хотел „Триград“ / „Мурсал“', at: [24.38, 41.60], lbl: [0, 25, 'middle'] },
    { name: 'Пампорово', night: 'Нощувки 3 и 4 · Хотел „Снежанка“ / „Орловец“', at: [24.69, 41.65], lbl: [13, 4, 'start'] },
    { name: 'Кърджали', night: 'Нощувка 5 · Хотел „Арпезос“ / „Бехи“', at: [25.37, 41.65], lbl: [-13, 5, 'end'] },
    { name: 'Асеновград', night: 'Нощувка 6 · Хотел „Асеновец“', at: [24.87, 42.01], lbl: [13, 4, 'start'] }
  ];

  const OPTIONAL = [
    { name: 'гр. Батак', info: 'Исторически музей и църквата-костница (Ден 1)', at: [24.22, 41.94] },
    { name: 'с. Ягодина', info: 'Етнографска музейна сбирка (Ден 2)', at: [24.33, 41.63] },
    { name: 'Широка лъка', info: 'Архитектурен резерват (Ден 3)', at: [24.58, 41.68] },
    { name: 'гр. Чепеларе', info: 'Музей на родопския карст (Ден 7)', at: [24.69, 41.72] },
    { name: 'Пещера Утробата', info: 'Над яз. Кърджали (Ден 5)', at: [25.27, 41.70] },
    { name: 'Караджов камък', info: 'Преход от с. Мостово (Ден 6)', at: [24.92, 41.85] }
  ];

  const CITIES = [
    { name: 'Пловдив', at: [24.75, 42.15], lbl: [0, -9, 'middle'] },
    { name: 'Пазарджик', at: [24.33, 42.19], lbl: [0, -9, 'middle'] },
    { name: 'Смолян', at: [24.70, 41.58], lbl: [8, 12, 'start'] },
    { name: 'Момчилград', at: [25.41, 41.53], lbl: [-7, 14, 'end'] },
    { name: 'Велинград', at: [23.99, 42.03], lbl: [-7, 13, 'end'] }
  ];

  // Опростена граница на България (лон, лат)
  const BG_BORDER = [
    [22.67, 44.22], [22.97, 44.02], [23.05, 43.85], [23.45, 43.85], [24.0, 43.72], [24.5, 43.7], [25.0, 43.7],
    [25.4, 43.62], [25.75, 43.72], [26.0, 43.88], [26.4, 44.03], [26.9, 44.13], [27.27, 44.13], [27.7, 43.98],
    [28.0, 43.83], [28.58, 43.74], [28.47, 43.38], [27.92, 43.2], [27.95, 42.95], [27.9, 42.7], [27.64, 42.56],
    [27.47, 42.5], [27.65, 42.45], [27.75, 42.35], [27.95, 42.1], [28.03, 41.98], [27.6, 41.95], [27.25, 42.08],
    [26.95, 42.0], [26.55, 41.92], [26.33, 41.73], [26.12, 41.5], [26.2, 41.35], [25.9, 41.32], [25.6, 41.32],
    [25.3, 41.24], [25.0, 41.35], [24.6, 41.43], [24.25, 41.53], [24.0, 41.47], [23.65, 41.38], [23.2, 41.33],
    [22.93, 41.34], [22.95, 41.62], [22.9, 41.9], [22.55, 42.1], [22.36, 42.32], [22.5, 42.45], [22.45, 42.75],
    [22.75, 42.88], [22.98, 43.1], [22.75, 43.35], [22.5, 43.45], [22.4, 43.6], [22.37, 43.8], [22.5, 44.0]
  ];

  const MOUNTAINS = [
    { name: 'С Т А Р А   П Л А Н И Н А', lbl: [24.6, 42.81], pts: [[22.9, 42.95], [24.5, 42.95], [25.95, 42.95], [25.95, 42.72], [25.0, 42.74], [24.0, 42.77], [23.4, 42.8], [22.9, 42.84]] },
    { name: 'С Р Е Д Н А   Г О Р А', lbl: [24.85, 42.49], pts: [[23.9, 42.56], [24.6, 42.6], [25.5, 42.57], [25.6, 42.47], [24.6, 42.43], [23.95, 42.45]] },
    { name: 'Р И Л А', lbl: [23.48, 42.13], pts: [[23.3, 42.24], [23.75, 42.27], [23.82, 42.07], [23.45, 41.98], [23.2, 42.1]] },
    { name: 'П И Р И Н', lbl: [23.42, 41.7], pts: [[23.25, 41.96], [23.6, 41.88], [23.66, 41.55], [23.4, 41.44], [23.18, 41.7]] },
    { name: 'З А П А Д Н И   Р О Д О П И', lbl: [24.0, 41.8], pts: [[23.82, 42.12], [24.4, 42.1], [24.9, 42.04], [25.4, 41.94], [25.95, 41.8], [25.95, 41.3], [25.6, 41.3], [25.0, 41.36], [24.5, 41.42], [24.0, 41.46], [23.74, 41.7], [23.78, 41.96]] }
  ];

  const RIVERS = [
    { name: 'р. Арда', lbl: [25.72, 41.64], pts: [[24.61, 41.45], [24.85, 41.5], [25.1, 41.56], [25.27, 41.63], [25.37, 41.645], [25.6, 41.62], [25.95, 41.58]] },
    { name: 'р. Марица', lbl: [25.3, 42.12], pts: [[23.55, 42.3], [23.95, 42.27], [24.33, 42.19], [24.75, 42.14], [25.2, 42.09], [25.6, 42.0], [25.95, 41.92]] },
    { name: 'р. Въча', lbl: null, pts: [[24.12, 41.72], [24.3, 41.88], [24.43, 41.93], [24.55, 42.0], [24.62, 42.1], [24.66, 42.15]] },
    { name: 'р. Искър', lbl: null, pts: [[23.4, 42.3], [23.5, 42.45], [23.42, 42.62], [23.5, 42.85]] }
  ];

  const DAMS = [
    { at: [24.17, 41.995], rx: 9, ry: 4 }, { at: [24.43, 41.93], rx: 8, ry: 3.5 },
    { at: [25.24, 41.635], rx: 17, ry: 5 }, { at: [25.55, 41.62], rx: 13, ry: 4 },
    { at: [24.1, 41.66], rx: 13, ry: 6, name: 'яз. Доспат' }, { at: [23.62, 42.43], rx: 11, ry: 6 }
  ];

  function el(tag, attrs = {}, parent) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const k in attrs) node.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(node);
    return node;
  }
  const polyPath = pts => 'M' + pts.map(p => P(...p).map(v => v.toFixed(1)).join(' ')).join('L') + 'Z';

  // Плавна линия (Catmull-Rom → Безие)
  function smoothPath(pts) {
    const p = pts.map(q => P(...q));
    let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d;
  }

  function label(g, text, x, y, cls, anchor = 'start') {
    const t = el('text', { x, y, class: 'lbl ' + (cls || ''), 'text-anchor': anchor }, g);
    t.textContent = text;
    return t;
  }

  function buildMap() {
    const svg = $('#routeMap');
    if (!svg) return;
    const W = 780, H = 560;

    // defs
    const defs = el('defs', {}, svg);
    const hatch = el('pattern', { id: 'mtn', width: 7, height: 7, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
    el('rect', { width: 7, height: 7, fill: '#efe2cc' }, hatch);
    el('line', { x1: 0, y1: 0, x2: 0, y2: 7, stroke: '#d9bf98', 'stroke-width': 2.2 }, hatch);
    const clip = el('clipPath', { id: 'bgClip' }, defs);
    el('path', { d: polyPath(BG_BORDER) }, clip);
    const shadow = el('filter', { id: 'shadow', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs);
    el('feDropShadow', { dx: 0, dy: 1.5, stdDeviation: 1.5, 'flood-opacity': .35 }, shadow);

    // Фон (съседни държави) и България
    el('rect', { width: W, height: H, fill: '#ecebf2' }, svg);
    el('path', { d: polyPath(BG_BORDER), fill: '#fbf9f1' }, svg);

    // Планини (изрязани по границата)
    const gM = el('g', { 'clip-path': 'url(#bgClip)', opacity: .9 }, svg);
    MOUNTAINS.forEach(m => el('path', { d: smoothClosed(m.pts), fill: 'url(#mtn)', stroke: '#d4b88f', 'stroke-width': 1 }, gM));

    // Реки и язовири
    const gW = el('g', { 'clip-path': 'url(#bgClip)' }, svg);
    RIVERS.forEach(r => el('path', { d: smoothPath(r.pts), fill: 'none', stroke: '#3b8fd6', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, gW));
    DAMS.forEach(dm => { const [x, y] = P(...dm.at); el('ellipse', { cx: x, cy: y, rx: dm.rx, ry: dm.ry, fill: '#9fd0f0', stroke: '#3b8fd6', 'stroke-width': 1 }, gW); });

    // Граница
    el('path', { d: polyPath(BG_BORDER), fill: 'none', stroke: '#7a3e9d', 'stroke-width': 2, 'stroke-dasharray': '9 3 2 3' }, svg);

    // Надписи – държави, планини, реки
    const gL = el('g', {}, svg);
    label(gL, 'Г Ъ Р Ц И Я', ...P(24.3, 41.33), 'lbl--country', 'middle');
    label(gL, 'Б Ъ Л Г А Р И Я', ...P(25.15, 42.3), 'lbl--country', 'middle').setAttribute('style', 'fill:#b4a98f;font-size:15px');
    MOUNTAINS.forEach(m => label(gL, m.name, ...P(...m.lbl), 'lbl--mtn', 'middle'));
    label(gL, 'И З Т О Ч Н И   Р О Д О П И', ...P(25.45, 41.42), 'lbl--mtn', 'middle');
    RIVERS.filter(r => r.lbl).forEach(r => label(gL, r.name, ...P(...r.lbl), 'lbl--water', 'middle'));
    DAMS.filter(d => d.name).forEach(d => { const [x, y] = P(...d.at); label(gL, d.name, x, y + 17, 'lbl--water', 'middle'); });

    // Маршрут по дни
    const gR = el('g', {}, svg);
    DAYS.forEach(d => {
      const dPath = smoothPath(d.pts);
      el('path', { d: dPath, class: 'route-under', 'data-day': d.n }, gR);
      el('path', { d: dPath, class: 'route', stroke: d.color, 'data-day': d.n }, gR);
      // табелка с номера на деня
      const mid = d.pts[Math.floor(d.pts.length / 2) - ({ 5: 1, 7: 2 }[d.n] || 0)];
      const [mx, my] = P(...mid);
      const off = { 1: [-16, -6], 2: [16, 0], 3: [0, 16], 4: [16, 6], 5: [0, -15], 6: [4, 17], 7: [-14, -10] }[d.n];
      const b = el('g', { class: 'day-badge', 'data-day': d.n, transform: `translate(${mx + off[0]} ${my + off[1]})` }, gR);
      el('rect', { x: -15, y: -9, width: 30, height: 18, rx: 9, fill: d.color, stroke: '#fff', 'stroke-width': 1.5 }, b);
      const t = el('text', { x: 0, y: 4.5, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#fff' }, b);
      t.textContent = 'Д' + d.n;
    });

    // Градове
    const gC = el('g', {}, svg);
    CITIES.forEach(c => {
      const [x, y] = P(...c.at);
      el('circle', { cx: x, cy: y, r: 3.6, fill: '#222', stroke: '#fff', 'stroke-width': 1.2 }, gC);
      label(gC, c.name, x + c.lbl[0], y + c.lbl[1], 'lbl--city', c.lbl[2]);
    });

    // Обекти по желание
    const gO = el('g', {}, svg);
    OPTIONAL.forEach(o => {
      const [x, y] = P(...o.at);
      const m = el('g', { class: 'marker', tabindex: 0, 'data-tip': `${o.name}|${o.info}|Обект по желание` }, gO);
      el('circle', { cx: x, cy: y, r: 5.5, fill: '#fff', stroke: '#555', 'stroke-width': 2 }, m);
    });

    // Хотели
    const gH = el('g', {}, svg);
    HOTELS.forEach(h => {
      const [x, y] = P(...h.at);
      const m = el('g', { class: 'marker', tabindex: 0, filter: 'url(#shadow)', 'data-tip': `${h.name}|${h.night}|Хотел` }, gH);
      el('rect', { x: x - 9, y: y - 8, width: 18, height: 16, rx: 4, fill: '#1d6fb8', stroke: '#fff', 'stroke-width': 1.5 }, m);
      const t = el('text', { x, y: y + 4.5, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#fff' }, m);
      t.textContent = 'H';
      label(gH, h.name, x + h.lbl[0], y + h.lbl[1], 'lbl--city', h.lbl[2]).style.fill = '#1d6fb8';
    });

    // София – звезда
    {
      const [x, y] = P(23.32, 42.70);
      const m = el('g', { class: 'marker', tabindex: 0, filter: 'url(#shadow)', 'data-tip': 'София|Начало (Ден 1) и край (Ден 7) на обиколката|Старт и финал' }, svg);
      el('path', { d: starPath(x, y, 13, 5.5), fill: '#d62828', stroke: '#fff', 'stroke-width': 1.5 }, m);
      label(svg, 'София', x + 16, y + 5, '', 'start').style.fontSize = '14px';
      label(svg, 'старт / финал', x + 16, y + 19, 'lbl--city', 'start');
    }

    // Основни обекти
    const gS = el('g', {}, svg);
    SITES.forEach(s => {
      const [x, y] = P(...s.at);
      const m = el('g', { class: 'marker', tabindex: 0, filter: 'url(#shadow)', 'data-site': s.n,
        'data-tip': `${s.n}. ${s.name}|${s.info}|${s.type === 'geo' ? 'Географски' : 'Историко-географски'} · Ден ${s.day}` }, gS);
      if (s.type === 'geo') {
        el('path', { d: `M${x} ${y - 14} L${x + 13} ${y + 9} L${x - 13} ${y + 9}Z`, fill: '#2f8f66', stroke: '#fff', 'stroke-width': 1.8, 'stroke-linejoin': 'round' }, m);
        const t = el('text', { x, y: y + 6.5, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#fff' }, m);
        t.textContent = s.n;
      } else {
        el('rect', { x: x - 10, y: y - 10, width: 20, height: 20, rx: 3, fill: '#8a5a2b', stroke: '#fff', 'stroke-width': 1.8 }, m);
        const t = el('text', { x, y: y + 4.5, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: '#fff' }, m);
        t.textContent = s.n;
      }
      label(gS, s.name, x + s.lbl[0], y + s.lbl[1], '', s.lbl[2]);
    });

    // Компас и мащаб
    const gK = el('g', { transform: 'translate(36 470)' }, svg);
    el('circle', { r: 20, fill: '#fff', stroke: '#b9b3c9' }, gK);
    el('path', { d: 'M0 -16 L6 2 L0 -2 L-6 2Z', fill: '#d62828' }, gK);
    el('path', { d: 'M0 16 L6 -2 L0 2 L-6 -2Z', fill: '#999' }, gK);
    const nT = el('text', { y: -24, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#333' }, gK); nT.textContent = 'С';

    const sb = el('g', { transform: `translate(18 ${H - 22})` }, svg);
    const len = 50 * KM;
    el('rect', { x: -6, y: -18, width: len + 40, height: 32, rx: 6, fill: 'rgba(255,255,255,.85)' }, sb);
    el('rect', { x: 0, y: 0, width: len / 2, height: 6, fill: '#333' }, sb);
    el('rect', { x: len / 2, y: 0, width: len / 2, height: 6, fill: '#fff', stroke: '#333' }, sb);
    [['0', 0], ['25', len / 2], ['50 км', len]].forEach(([s, x]) => {
      const t = el('text', { x, y: -5, 'font-size': 10.5, fill: '#333', 'text-anchor': x ? 'middle' : 'start' }, sb); t.textContent = s;
    });

    // Карта-врезка: цяла България
    buildInset(svg, W);
  }

  function smoothClosed(pts) {
    const p = pts.map(q => P(...q)), n = p.length;
    let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
    for (let i = 0; i < n; i++) {
      const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
      d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d + 'Z';
  }

  function starPath(cx, cy, R, r) {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r : R;
      d += (i ? 'L' : 'M') + (cx + rad * Math.cos(a)).toFixed(1) + ' ' + (cy + rad * Math.sin(a)).toFixed(1);
    }
    return d + 'Z';
  }

  function buildInset(svg, W) {
    const w = 150, h = 100, x0 = W - w - 8, y0 = 8;
    const Q = (lon, lat) => [x0 + 8 + (lon - 22.3) * 20.5, y0 + 8 + (44.25 - lat) * 27];
    const g = el('g', {}, svg);
    el('rect', { x: x0, y: y0, width: w, height: h, rx: 8, fill: '#fff', stroke: '#c9c3d6' }, g);
    el('path', { d: 'M' + BG_BORDER.map(p => Q(...p).map(v => v.toFixed(1)).join(' ')).join('L') + 'Z', fill: '#e3f1e8', stroke: '#7a3e9d', 'stroke-width': 1 }, g);
    const [ax, ay] = Q(23.0, 42.85), [bx, by] = Q(25.9, 41.3);
    el('rect', { x: ax, y: ay, width: bx - ax, height: by - ay, fill: 'rgba(214,40,40,.12)', stroke: '#d62828', 'stroke-width': 1.5 }, g);
    const [sx, sy] = Q(23.32, 42.70);
    el('circle', { cx: sx, cy: sy, r: 2.5, fill: '#d62828' }, g);
    const t = el('text', { x: x0 + w / 2, y: y0 + h - 6, 'text-anchor': 'middle', 'font-size': 9.5, fill: '#555', 'font-weight': 600 }, g);
    t.textContent = 'Местоположение в България';
    // Черно море
    const [mx, my] = Q(28.4, 42.6);
    const s = el('text', { x: mx, y: my, 'text-anchor': 'middle', 'font-size': 7, fill: '#3b8fd6', 'font-style': 'italic' }, g);
    s.textContent = 'Ч. море';
  }

  function buildMapUi() {
    const svg = $('#routeMap'), tip = $('#mapTip'), box = $('#mapScroll');
    if (!svg) return;

    // Легенда – дни
    const ul = $('#legendDays');
    DAYS.forEach(d => {
      const li = document.createElement('li');
      li.dataset.day = d.n;
      li.style.setProperty('--c', d.color);
      li.innerHTML = `<span class="swatch"></span><span><b>Ден ${d.n}</b></span>`;
      li.title = d.title + ' (кликнете, за да приближите)';
      ul.appendChild(li);
    });
    let activeDay = null;
    const highlightDay = n => {
      activeDay = n;
      $$('.route, .route-under, .day-badge', svg).forEach(p => p.classList.toggle('dim', n && +p.dataset.day !== n));
      $$('.day-badge', svg).forEach(p => p.style.opacity = n && +p.dataset.day !== n ? .2 : 1);
      $$('li', ul).forEach(li => li.classList.toggle('is-active', +li.dataset.day === n));
      if (real) real.highlightDay(n);
    };
    ul.addEventListener('mouseover', e => { const li = e.target.closest('li'); if (li) highlightDay(+li.dataset.day); });
    ul.addEventListener('mouseleave', () => highlightDay(null));
    ul.addEventListener('click', e => {
      const li = e.target.closest('li'); if (!li) return;
      const n = +li.dataset.day; highlightDay(n);
      if (view === 'real' && real) { real.focusDay(n); $('#mapMain').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); return; }
      // приближава картата до маршрута на деня
      const xs = [], ys = [];
      DAYS[n - 1].pts.forEach(p => { const [x, y] = P(...p); xs.push(x); ys.push(y); });
      zoom.fit(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), 60);
      box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    // Списък под картата
    const list = $('#mapList');
    SITES.forEach(s => {
      const li = document.createElement('li');
      li.dataset.site = s.n;
      li.innerHTML = `<span class="num num--${s.type}">${s.n}</span><span>${s.name}<small>Ден ${s.day} · ${s.info}</small></span>`;
      list.appendChild(li);
    });
    list.addEventListener('click', e => {
      const li = e.target.closest('li'); if (!li) return;
      const s = SITES[+li.dataset.site - 1];
      if (view === 'real' && real) { $('#mapMain').scrollIntoView({ behavior: 'smooth', block: 'center' }); real.focusSite(s.n); return; }
      const m = $(`.marker[data-site="${s.n}"]`, svg);
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const [x, y] = P(...s.at);
      zoom.fit(x - 70, y - 50, x + 70, y + 50, 0, () => showTip(m));
    });

    // ---------- Подсказки ----------
    let pinned = null;
    function showTip(m) {
      if (!m) return;
      const [title, info, kind] = m.dataset.tip.split('|');
      tip.innerHTML = `<b>${title}</b>${info}<br><span>${kind}</span>`;
      const r = m.getBoundingClientRect(), br = box.getBoundingClientRect();
      tip.hidden = false;
      const half = tip.offsetWidth / 2;
      let x = r.left + r.width / 2 - br.left;
      x = Math.max(half + 6, Math.min(x, box.clientWidth - half - 6));
      const y = r.top - br.top;
      tip.style.left = x + 'px';
      if (y < tip.offsetHeight + 16) { tip.style.top = (r.bottom - br.top) + 'px'; tip.style.transform = 'translate(-50%, 14px)'; }
      else { tip.style.top = y + 'px'; tip.style.transform = ''; }
      $$('.marker.is-active', svg).forEach(n => n.classList.remove('is-active'));
      m.classList.add('is-active');
      pinned = m;
    }
    function hideTip() { tip.hidden = true; pinned = null; $$('.marker.is-active', svg).forEach(n => n.classList.remove('is-active')); }

    const canHover = () => matchMedia('(hover:hover)').matches;
    svg.addEventListener('mouseover', e => { const m = e.target.closest('.marker'); if (m && canHover() && !zoom.dragging) showTip(m); });
    svg.addEventListener('mouseout', e => { if (e.target.closest('.marker') && canHover()) hideTip(); });
    svg.addEventListener('click', e => {
      if (zoom.moved) return; // беше влачене, не клик
      const m = e.target.closest('.marker');
      if (m) { pinned === m ? hideTip() : showTip(m); } else hideTip();
    });
    svg.addEventListener('keydown', e => { const m = e.target.closest('.marker'); if (m && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); showTip(m); } });

    // ---------- Увеличаване и местене ----------
    const zoom = initZoom(svg, box, hideTip);

    // ---------- Истинска карта + превключване ----------
    let view = 'real';
    let real = null;
    const tabs = $$('.map-tab'), note = $('#mapOffline');
    function setView(v) {
      view = v;
      tabs.forEach(t => { const on = t.dataset.view === v; t.classList.toggle('is-active', on); t.setAttribute('aria-selected', on); });
      $('#viewReal').hidden = v !== 'real';
      $('#viewTemplate').hidden = v !== 'template';
      $('#mapCard').classList.toggle('is-real', v === 'real');
      hideTip();
      if (v === 'real' && real) real.refresh();
    }
    tabs.forEach(t => t.addEventListener('click', () => {
      if (t.dataset.view === 'real' && !real) { note.hidden = false; return; }
      setView(t.dataset.view);
    }));
    real = initRealMap(() => { real = null; setView('template'); note.hidden = false; });
    if (!real) { setView('template'); note.hidden = false; } else setView('real');
  }

  /* =======================================================
     1б. ИСТИНСКА КАРТА (Leaflet + OpenStreetMap)
     ======================================================= */
  // Точни координати [ширина, дължина] за истинската карта
  const REAL = {
    sites: { 1: [42.0470, 24.1030], 2: [41.9650, 24.4050], 3: [41.6240, 24.3800], 4: [41.4520, 24.6080],
             5: [41.5519, 25.5503], 6: [41.7183, 25.4600], 7: [41.8795, 24.9686], 8: [41.8186, 24.5925] },
    hotels: [[41.9780, 24.2117], [41.6034, 24.3807], [41.6522, 24.6942], [41.6500, 25.3667], [42.0083, 24.8750]],
    optional: [[41.9425, 24.2186], [41.6300, 24.3300], [41.6797, 24.5806], [41.7250, 24.6850], [41.6880, 25.2780], [41.8550, 24.9300]],
    sofia: [42.6977, 23.3219]
  };
  const PHOTOS = { 1: 'tsepina', 2: 'ravnogor', 3: 'trigrad', 4: 'arda', 5: 'tatul', 6: 'perperikon', 7: 'belintash', 8: 'bridges' };

  function initRealMap(onFail) {
    const host = $('#realMap');
    if (!host || !window.L || !window.ROUTE_DATA || navigator.onLine === false) return null;

    const map = L.map(host, { zoomControl: true, scrollWheelZoom: true, attributionControl: true, zoomSnap: 0.25, zoomDelta: 0.5, wheelPxPerZoomLevel: 90 });
    const tiles = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
    }).addTo(map);

    // Ако плочките не се заредят (няма интернет) – минаваме на шаблона
    let loaded = 0, failed = 0, gaveUp = false;
    tiles.on('tileload', () => loaded++);
    tiles.on('tileerror', () => { failed++; if (!loaded && failed >= 4 && !gaveUp) { gaveUp = true; onFail(); } });

    // Маршрут по дни
    const lines = {};
    const all = [];
    DAYS.forEach(d => {
      const data = ROUTE_DATA[d.n];
      if (!data) return;
      all.push(...data.line);
      const under = L.polyline(data.line, { color: '#fff', weight: 9, opacity: .9, interactive: false }).addTo(map);
      const line = L.polyline(data.line, { color: d.color, weight: 5, opacity: .95 }).addTo(map);
      line.bindPopup(`<div class="pop"><b class="pop__day" style="--c:${d.color}">Ден ${d.n}</b><h4>${d.title}</h4><p>около ${data.km} км по пътищата</p></div>`);
      line.on('mouseover', () => line.setStyle({ weight: 7 }));
      line.on('mouseout', () => line.setStyle({ weight: 5 }));
      lines[d.n] = { line, under, bounds: line.getBounds() };
    });
    const allBounds = L.latLngBounds(all);

    // Знаци – същите като в легендата
    const icon = (html, size) => L.divIcon({ className: 'rm-icon', html, iconSize: size, iconAnchor: [size[0] / 2, size[1] / 2], popupAnchor: [0, -size[1] / 2] });
    const svgGeo = n => `<svg viewBox="0 0 34 30"><path d="M17 2 L32 28 H2Z" fill="#2f8f66" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/><text x="17" y="24" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">${n}</text></svg>`;
    const svgHist = n => `<svg viewBox="0 0 28 28"><rect x="2" y="2" width="24" height="24" rx="4" fill="#8a5a2b" stroke="#fff" stroke-width="2.2"/><text x="14" y="19" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">${n}</text></svg>`;
    const svgHotel = '<svg viewBox="0 0 24 22"><rect x="1.5" y="1.5" width="21" height="19" rx="5" fill="#1d6fb8" stroke="#fff" stroke-width="2"/><text x="12" y="15.5" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">H</text></svg>';
    const svgOpt = '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="#fff" stroke="#555" stroke-width="2.4"/></svg>';
    const svgStar = '<svg viewBox="0 0 30 30"><path d="M15 2l3.4 7.6 8.2.8-6.2 5.5 1.8 8.1L15 19.8 7.8 24l1.8-8.1L3.4 10.4l8.2-.8z" fill="#d62828" stroke="#fff" stroke-width="1.8"/></svg>';

    const siteMarkers = {};
    SITES.forEach(s => {
      const m = L.marker(REAL.sites[s.n], {
        icon: icon(s.type === 'geo' ? svgGeo(s.n) : svgHist(s.n), s.type === 'geo' ? [34, 30] : [28, 28]),
        title: s.name, zIndexOffset: 1000, riseOnHover: true
      }).addTo(map);
      m.bindPopup(`<div class="pop pop--photo"><img src="img/places/${PHOTOS[s.n]}.jpg" alt="${s.name}"><div class="pop__body"><b class="pop__day" style="--c:${DAYS[s.day - 1].color}">Ден ${s.day}</b><h4>${s.n}. ${s.name}</h4><p>${s.info}</p><a href="#sites" class="pop__link">Още за обекта →</a></div></div>`, { maxWidth: 260, minWidth: 220 });
      m.bindTooltip(s.name, { direction: 'top', offset: [0, -14] });
      siteMarkers[s.n] = m;
    });
    HOTELS.forEach((h, i) => {
      L.marker(REAL.hotels[i], { icon: icon(svgHotel, [24, 22]), title: h.name, zIndexOffset: 500 })
        .addTo(map).bindPopup(`<div class="pop"><h4>${h.name}</h4><p>${h.night}</p></div>`).bindTooltip(h.name, { direction: 'top', offset: [0, -10] });
    });
    OPTIONAL.forEach((o, i) => {
      L.marker(REAL.optional[i], { icon: icon(svgOpt, [16, 16]), title: o.name })
        .addTo(map).bindPopup(`<div class="pop"><h4>${o.name}</h4><p>${o.info}</p><p class="pop__muted">Обект по желание</p></div>`);
    });
    L.marker(REAL.sofia, { icon: icon(svgStar, [30, 30]), title: 'София', zIndexOffset: 900 })
      .addTo(map).bindPopup('<div class="pop"><h4>София</h4><p>Начало (Ден 1) и край (Ден 7) на обиколката</p></div>').bindTooltip('София – старт и финал', { direction: 'right', offset: [12, 0], permanent: true, className: 'rm-label' });

    // Бутон „Целият маршрут“
    const Reset = L.Control.extend({
      options: { position: 'topleft' },
      onAdd() {
        const b = L.DomUtil.create('button', 'rm-reset');
        b.type = 'button'; b.title = 'Целият маршрут'; b.setAttribute('aria-label', 'Целият маршрут'); b.textContent = '⤢';
        L.DomEvent.disableClickPropagation(b);
        b.addEventListener('click', () => { api.highlightDay(null); fitAll(); });
        return b;
      }
    });
    map.addControl(new Reset());

    const fitAll = () => map.fitBounds(allBounds, { padding: innerWidth < 700 ? [8, 8] : [24, 24] });
    fitAll();

    const api = {
      refresh() { setTimeout(() => { map.invalidateSize(); }, 30); },
      highlightDay(n) {
        Object.entries(lines).forEach(([k, o]) => {
          const on = !n || +k === n;
          o.line.setStyle({ opacity: on ? .95 : .2 });
          o.under.setStyle({ opacity: on ? .9 : .15 });
          if (on && n) o.line.bringToFront();
        });
      },
      focusDay(n) { if (lines[n]) map.flyToBounds(lines[n].bounds, { padding: [40, 40], duration: .8 }); },
      focusSite(n) {
        const m = siteMarkers[n]; if (!m) return;
        map.flyTo(m.getLatLng(), 13, { duration: .8 });
        map.once('moveend', () => m.openPopup());
      }
    };
    return api;
  }

  function initZoom(svg, box, onChange) {
    const W = 780, H = 560, MAX = 6;
    let vb = { x: 0, y: 0, w: W, h: H };
    let anim = null;
    const api = { dragging: false, moved: false };
    const level = $('#zoomLevel'), btnIn = $('#zoomIn'), btnOut = $('#zoomOut');

    function clamp(v) {
      const w = Math.min(W, Math.max(W / MAX, v.w));
      const h = w * H / W;
      return { w, h, x: Math.min(W - w, Math.max(0, v.x)), y: Math.min(H - h, Math.max(0, v.y)) };
    }
    function apply(v) {
      vb = clamp(v);
      svg.setAttribute('viewBox', `${vb.x.toFixed(2)} ${vb.y.toFixed(2)} ${vb.w.toFixed(2)} ${vb.h.toFixed(2)}`);
      const z = W / vb.w;
      level.textContent = Math.round(z * 100) + '%';
      btnIn.disabled = z >= MAX - 0.01;
      btnOut.disabled = z <= 1.01;
      onChange && onChange();
    }
    function animateTo(target, done) {
      cancelAnimationFrame(anim);
      const from = { ...vb }, to = clamp(target), t0 = performance.now(), dur = 380;
      const step = now => {
        const t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 3);
        apply({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, w: from.w + (to.w - from.w) * e });
        if (t < 1) anim = requestAnimationFrame(step); else done && done();
      };
      anim = requestAnimationFrame(step);
    }
    // точка от екрана -> координати в картата
    function toSvg(cx, cy) {
      const r = svg.getBoundingClientRect();
      return [vb.x + (cx - r.left) / r.width * vb.w, vb.y + (cy - r.top) / r.height * vb.h];
    }
    function zoomAt(factor, px, py, smooth) {
      const w = Math.min(W, Math.max(W / MAX, vb.w / factor)), k = w / vb.w;
      const t = { x: px - (px - vb.x) * k, y: py - (py - vb.y) * k, w };
      smooth ? animateTo(t) : apply(t);
    }
    const center = () => [vb.x + vb.w / 2, vb.y + vb.h / 2];

    api.fit = (x1, y1, x2, y2, pad = 40, done) => {
      let w = Math.max(x2 - x1 + pad * 2, (y2 - y1 + pad * 2) * W / H);
      w = Math.min(W, Math.max(W / MAX, w));
      const h = w * H / W;
      animateTo({ x: (x1 + x2) / 2 - w / 2, y: (y1 + y2) / 2 - h / 2, w }, done);
    };
    api.reset = () => animateTo({ x: 0, y: 0, w: W });

    btnIn.addEventListener('click', () => zoomAt(1.6, ...center(), true));
    btnOut.addEventListener('click', () => zoomAt(1 / 1.6, ...center(), true));
    $('#zoomReset').addEventListener('click', api.reset);

    // Цял екран
    const card = $('#mapCard'), btnFull = $('#zoomFull');
    btnFull.addEventListener('click', () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (card.requestFullscreen) card.requestFullscreen().catch(() => card.classList.toggle('is-full'));
      else { card.classList.toggle('is-full'); document.body.classList.toggle('no-scroll', card.classList.contains('is-full')); }
    });

    // Колелце на мишката
    svg.addEventListener('wheel', e => {
      e.preventDefault();
      zoomAt(Math.exp(-e.deltaY * 0.0022), ...toSvg(e.clientX, e.clientY));
    }, { passive: false });

    // Двоен клик
    svg.addEventListener('dblclick', e => { e.preventDefault(); zoomAt(2, ...toSvg(e.clientX, e.clientY), true); });

    // Влачене и щипване (мишка + пръсти)
    const pts = new Map();
    let start = null;
    svg.addEventListener('pointerdown', e => {
      if (e.button !== undefined && e.button > 0) return;
      cancelAnimationFrame(anim);
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      start = snapshot();
      api.moved = false;
    });
    function snapshot() {
      const arr = [...pts.values()];
      const c = arr.reduce((a, p) => ({ x: a.x + p.x / arr.length, y: a.y + p.y / arr.length }), { x: 0, y: 0 });
      const d = arr.length > 1 ? Math.hypot(arr[0].x - arr[1].x, arr[0].y - arr[1].y) : 0;
      return { vb: { ...vb }, c, d, n: arr.length };
    }
    window.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const now = snapshot();
      if (now.n !== start.n) { start = now; return; }
      const dx = now.c.x - start.c.x, dy = now.c.y - start.c.y;
      if (!api.moved && Math.hypot(dx, dy) < 5 && now.n === 1) return;
      if (!api.moved) { api.moved = true; api.dragging = true; svg.classList.add('is-dragging'); try { svg.setPointerCapture(e.pointerId); } catch (_) {} }
      const r = svg.getBoundingClientRect();
      const scale = start.vb.w / r.width;
      let w = start.vb.w;
      if (now.n > 1 && start.d > 0) w = start.vb.w * start.d / now.d;
      w = Math.min(W, Math.max(W / MAX, w));
      const k = w / start.vb.w;
      // точката под центъра на пръстите остава на място
      const ax = start.vb.x + (start.c.x - r.left) * scale, ay = start.vb.y + (start.c.y - r.top) * scale;
      apply({ x: ax - (now.c.x - r.left) * scale * k, y: ay - (now.c.y - r.top) * scale * k, w });
    });
    const end = e => {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId);
      start = pts.size ? snapshot() : null;
      if (!pts.size) {
        api.dragging = false; svg.classList.remove('is-dragging');
        setTimeout(() => { api.moved = false; }, 0);
      }
    };
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);

    // Клавиатура: + / - / 0 когато картата е на фокус
    box.tabIndex = 0;
    box.addEventListener('keydown', e => {
      if (e.key === '+' || e.key === '=') zoomAt(1.6, ...center(), true);
      else if (e.key === '-') zoomAt(1 / 1.6, ...center(), true);
      else if (e.key === '0') api.reset();
    });

    apply(vb);
    return api;
  }

  /* =======================================================
     2. НАВИГАЦИЯ, ХЕДЪР, ПРЕВЪРТАНЕ
     ======================================================= */
  function initNav() {
    const header = $('#header'), nav = $('#nav'), burger = $('#burger');
    const toTop = $('#toTop'), cta = $('#mobileCta'), hero = $('#home');

    const setMenu = open => {
      nav.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', open);
      burger.setAttribute('aria-label', open ? 'Затвори менюто' : 'Отвори менюто');
      document.body.classList.toggle('no-scroll', open);
    };
    burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
    nav.addEventListener('click', e => { if (e.target.closest('a, button')) setMenu(false); });
    window.addEventListener('resize', () => { if (innerWidth > 900) setMenu(false); });

    const onScroll = () => {
      const y = scrollY;
      header.classList.toggle('is-scrolled', y > 10);
      toTop.classList.toggle('is-show', y > 700);
      cta.classList.toggle('is-show', y > hero.offsetHeight * 0.7);
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

    // Активна връзка в менюто
    const links = $$('.nav__link');
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(s => io.observe(s));

    // Появяване при превъртане
    const ro = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-visible'); ro.unobserve(en.target); } });
    }, { threshold: 0.12 });
    $$('.reveal').forEach(n => ro.observe(n));
  }

  /* =======================================================
     3. ФИЛТЪР НА ОБЕКТИТЕ
     ======================================================= */
  function initFilter() {
    const chips = $$('.chip');
    chips.forEach(c => c.addEventListener('click', () => {
      chips.forEach(x => { x.classList.toggle('is-active', x === c); x.setAttribute('aria-selected', x === c); });
      const f = c.dataset.filter;
      $$('.card').forEach(card => {
        const show = f === 'all' || card.dataset.type === f;
        card.classList.toggle('is-hidden', !show);
        if (show) card.classList.add('is-visible');
      });
    }));
  }

  /* =======================================================
     4. ТОСТ
     ======================================================= */
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('is-show'), 3200);
  }

  /* =======================================================
     5. „ОЩЕ НЕ РАБОТИ“ – вход, регистрация, записване
     ======================================================= */
  const SOON = {
    login: ['Входът още не работи', 'Профилите в T.A.M.R. все още се разработват. Скоро ще можете да влизате в сайта.'],
    register: ['Регистрацията още не работи', 'Профилите в T.A.M.R. все още се разработват. Скоро ще можете да си направите профил.'],
    booking: ['Записването онлайн още не работи', 'Скоро ще можете да запазвате място за обиколката директно от сайта.']
  };
  let lastFocus = null;

  function openSoon(kind) {
    const m = $('#modal-soon');
    const [title, text] = SOON[kind] || SOON.booking;
    $('#soonTitle').textContent = title;
    $('#soonText').textContent = text;
    lastFocus = document.activeElement;
    m.hidden = false;
    document.body.classList.add('no-scroll');
    setTimeout(() => $('.btn', m).focus(), 60);
  }
  function closeModal() {
    $('#modal-soon').hidden = true;
    document.body.classList.remove('no-scroll');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    lastFocus = null;
  }

  function initModals() {
    document.addEventListener('click', e => {
      const opener = e.target.closest('[data-open]');
      if (opener) { e.preventDefault(); openSoon(opener.dataset.open); return; }
      if (e.target.closest('[data-close]')) closeModal();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal-soon').hidden) closeModal(); });
  }

  /* ======================================================= */
  document.addEventListener('DOMContentLoaded', () => {
    buildMap();
    buildMapUi();
    initNav();
    initFilter();
    initModals();
  });
})();
