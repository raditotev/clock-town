/* Each place has the hours it can ask for (24h), and its lines; {t} becomes the time in words. */
const PLACES = [
  { e: '🥐', c: '#ffb37a', r: '#ff6f4d', from: 6, to: 9, ask: ['Пекарната отваря в {t}.', 'The bakery opens at {t}.'], yes: ['Пекарната е отворена! Мирише на кифли!', 'The bakery is open! Smell the buns!'] },
  { e: '📚', c: '#9fd0ff', r: '#4a7fd0', from: 8, to: 11, ask: ['Училището започва в {t}.', 'School starts at {t}.'], yes: ['Звънецът би! Час е!', 'The bell rings! Time for class!'] },
  { e: '🍲', c: '#b8e6a8', r: '#3f9a5c', from: 12, to: 14, ask: ['Обядът е в {t}.', 'Lunch is at {t}.'], yes: ['Супата е готова! Добър апетит!', 'The soup is ready! Enjoy!'] },
  { e: '🚂', c: '#ffd98a', r: '#a5563f', from: 10, to: 18, ask: ['Влакът тръгва в {t}.', 'The train leaves at {t}.'], yes: ['Ту-туу! Влакът тръгна!', 'Choo choo! Off goes the train!'] },
  { e: '🎬', c: '#e0b8f0', r: '#8a55b8', from: 17, to: 20, ask: ['Филмът започва в {t}.', 'The film starts at {t}.'], yes: ['Светлините угаснаха! Филмът започна!', 'Lights out! The film begins!'] },
  { e: '🛏️', c: '#ffc0d4', r: '#d8588a', from: 19, to: 21, ask: ['Време за сън е в {t}.', 'Bedtime is at {t}.'], yes: ['Лека нощ, Блуп!', 'Good night, Bloop!'] }
];
const LOT = 9;
let done = K.store.get('clock-town', 0), time = 600, goal, place, slips = 0, busy = false, lastPlace = -1;
const step = () => done < 3 ? 60 : done < 6 ? 30 : done < 12 ? 15 : 5;

function words(t) {
  const h = (t / 60 | 0) % 12 || 12, m = t % 60, nx = h % 12 + 1, H = n => K.num(n, 'm');
  if (K.lang === 'en') return m === 0 ? H(h) + " o'clock" : m === 30 ? 'half past ' + H(h) : m === 15 ? 'quarter past ' + H(h) : m === 45 ? 'quarter to ' + H(nx) : m < 30 ? `${K.num(m)} past ${H(h)}` : `${K.num(60 - m)} to ${H(nx)}`;
  return m === 0 ? H(h) + (h === 1 ? ' час' : ' часа') : m === 30 ? H(h) + ' и половина' : m < 30 ? `${H(h)} и ${K.num(m, 'f')}` : `${H(nx)} без ${K.num(60 - m, 'f')}`;
}
const digits = t => `${(t / 60 | 0) % 12 || 12}:${String(t % 60).padStart(2, '0')}`;
function newGoal() {
  do place = rnd(0, PLACES.length - 1); while (place === lastPlace); lastPlace = place;
  const p = PLACES[place], s = step();
  do {
    goal = rnd(p.from, p.to) * 60;
    if (s === 30) goal += 30; else if (s === 15) goal += pick([15, 45]); else if (s === 5) goal += pick([5, 10, 20, 25, 35, 40, 50, 55]);
  } while (goal % 720 === Math.round(time) % 720);
  slips = 0;
}
const hand = (w, l, c) => `<line x1="0" y1="${w}" x2="0" y2="${-l}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
function drawClock() {
  const spot = (i, r) => { const a = i * Math.PI / 6; return `x="${(Math.sin(a) * r).toFixed(1)}" y="${(-Math.cos(a) * r).toFixed(1)}"`; };
  let s = '<circle r="97" fill="#ff6f7d"/><circle r="88" fill="#fff8ee"/>';
  for (let i = 0; i < 60; i++) s += `<line y1="-${i % 5 ? 84 : 81}" y2="-86" stroke="#4b2456" stroke-width="${i % 5 ? 1 : 2.5}" transform="rotate(${i * 6})"/>`;
  for (let i = 1; i <= 12; i++) s += `<text ${spot(i, 69)}>${i}</text>`;
  if (step() === 5) { s += '<g class="mins">'; for (let i = 1; i <= 12; i++) s += `<text ${spot(i, 54)}>${i * 5 % 60}</text>`; s += '</g>'; }
  $('#clock').innerHTML = s + `<g id="mh">${hand(6, 62, '#2fb7b0')}</g><g id="hh">${hand(10, 38, '#4b2456')}</g><circle r="8" fill="#ffd23f" stroke="#4b2456" stroke-width="3"/>`;
}
const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k).toString(16).padStart(2, '0')).join('');
const SKY = [[0, '#1b1650', '#3d2f78'], [300, '#2b2468', '#6a4a90'], [390, '#7fb0e0', '#ffc79a'], [540, '#4cb7dc', '#d8f3f0'], [960, '#4cb7dc', '#ffe3cf'], [1110, '#7a7fd0', '#ffa47a'], [1230, '#2b2468', '#7a4a90'], [1440, '#1b1650', '#3d2f78']];
function drawTime() {
  const t = (time % 1440 + 1440) % 1440, i = SKY.findIndex(s => s[0] > t), a = SKY[i - 1], b = SKY[i], k = (t - a[0]) / (b[0] - a[0]);
  const st = $('#stage').style; st.setProperty('--s1', mix(a[1], b[1], k)); st.setProperty('--s2', mix(a[2], b[2], k));
  const day = t >= 360 && t < 1140, q = day ? (t - 360) / 780 : ((t + 300) % 1440) / 660;
  $('#orb').classList.toggle('moon', !day); st.setProperty('--ox', 4 + q * 92 + '%'); st.setProperty('--oy', 52 - Math.sin(q * Math.PI) * 42 + '%');
  $('#stage').classList.toggle('night', !day);
  $('#mh').setAttribute('transform', `rotate(${t % 60 * 6})`); $('#hh').setAttribute('transform', `rotate(${t / 2})`);
  $('#clock').setAttribute('aria-label', digits(Math.round(t) % 1440));
}
function render() {
  K.stars(done % LOT, LOT); drawClock(); drawTime();
  $('#ok').innerHTML = K.ICON.check; $('#ok').setAttribute('aria-label', K.t('Готово', 'Done'));
  $('#hint').hidden = slips < 2; $('#hint').textContent = digits(goal);
  $('#town').innerHTML = PLACES.map((p, i) => `<div class="house ${i === place ? 'goal' : ''}"><svg viewBox="0 0 100 110" preserveAspectRatio="none" aria-hidden="true"><path class="wall" d="M10 42h80v66H10z" fill="${p.c}"/><path d="M0 46L50 6L100 46z" fill="${p.r}"/><path class="door" d="M36 108V86a14 14 0 0 1 28 0v22z"/></svg><i>${p.e}</i></div>`).join('');
}
function ask() { if (!busy) return K.say(K.t(...PLACES[place].ask).replace('{t}', words(goal)) + ' ' + K.t('Нагласи часовника.', 'Set the clock.')); }

/* Dragging either hand turns both, as on a real clock. */
let drag = null;
const angle = ev => { const r = $('#clock').getBoundingClientRect(), x = ev.clientX - r.left - r.width / 2, y = ev.clientY - r.top - r.height / 2; return { a: (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360, r: Math.hypot(x, y) / r.width * 200 }; };
const off = (a, b) => ((a - b) % 360 + 540) % 360 - 180;
$('#clock').addEventListener('pointerdown', ev => {
  if (busy) return;
  const p = angle(ev), dm = Math.abs(off(p.a, time % 60 * 6)), dh = Math.abs(off(p.a, time / 2));
  const hour = step() === 60 || (Math.abs(dm - dh) < 12 ? p.r < 40 : dh < dm);
  drag = { a: p.a, hour }; try { $('#clock').setPointerCapture(ev.pointerId); } catch (e) {} K.sfx.tap();
});
function turn(ev) {
  if (!drag) return;
  const p = angle(ev), d = off(p.a, drag.a), before = Math.floor(time / step()); drag.a = p.a;
  time = (time + (drag.hour ? d * 2 : d / 6) + 1440) % 1440;
  if (Math.floor(time / step()) !== before) K.note(700, 0, .04, 'square', 1, .04);
  drawTime();
}
$('#clock').addEventListener('pointermove', turn);
function drop() {
  if (!drag) return; drag = null;
  const s = step(); time = Math.round(time / s) * s % 1440; drawTime(); K.say(words(time));
}
$('#clock').addEventListener('pointerup', ev => { turn(ev); drop(); }); $('#clock').addEventListener('pointercancel', drop);

$('#ok').onclick = async () => {
  if (busy) return; drop();
  if (time % 720 !== goal % 720) {
    slips++; K.sfx.no(); K.shake($('#clock')); $('#hint').hidden = slips < 2;
    return K.say(K.t(`Часовникът показва ${words(time)}. Трябва ни ${words(goal)}.`, `The clock says ${words(time)}. We need ${words(goal)}.`));
  }
  busy = true;
  if (time !== goal) { time = goal; drawTime(); }
  done++; K.store.set('clock-town', done); K.stars((done - 1) % LOT + 1, LOT);
  const h = document.querySelectorAll('.house')[place]; h.classList.add('open'); K.sfx.star(); K.burst(h);
  await K.say(K.t(...PLACES[place].yes)); await wait(500);
  if (done % LOT === 0) await K.party(K.t('Градът работи като часовник!', 'The town runs like clockwork!'));
  busy = false; newGoal(); render(); ask();
};
newGoal();
K.game({ name: ['Градът на часовника', 'Clock Town'], about: ['Завърти стрелките и събуди града.', 'Turn the hands and wake up the town.'], start: () => { render(); ask(); }, render: () => { if (!busy) render(); }, ask });
