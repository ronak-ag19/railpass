// Railpass SPA — hash-routed screens with interactive flows (book a ticket,
// check PNR, seat alerts). Vanilla JS, no framework, no build step so it can be
// served straight from GitHub Pages. Screen markup lives in <template>s in
// index.html; this file renders the active route and wires up each flow.

const app = document.getElementById('app');

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = '✓ ' + msg;
  t.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { t.hidden = true; }, 3500);
}

function mount(id) {
  const tpl = document.getElementById(id);
  app.innerHTML = '';
  app.appendChild(tpl.content.cloneNode(true));
}

function fillOptions(sel, items, selectedIndex = 0) {
  sel.innerHTML = items.map((v, i) => `<option${i === selectedIndex ? ' selected' : ''}>${v}</option>`).join('');
}

// ---------- Home ----------
function renderHome() {
  mount('screen-home');
  const trips = app.querySelector('[data-testid="home-trips"]');
  trips.innerHTML = RP.trips.length
    ? RP.trips.map((t) => `<div class="row">
        <div><b>${t.from} → ${t.to}</b><div class="muted">${t.train} · ${t.date}</div></div>
        <div class="right"><span class="pill">${t.status}</span></div>
      </div>`).join('')
    : '<div class="empty">No upcoming trips — book your first ticket.</div>';

  const trav = app.querySelector('[data-testid="home-travellers"]');
  trav.innerHTML = RP.travellers.map((p) => `<div class="row">
      <div><b>${p.name}</b></div>
      <div class="right muted">${p.age} · ${p.gender}</div>
    </div>`).join('');
}

// ---------- Book a ticket (wizard) ----------
let bookStep = 1;
let pickedTrain = null;
function renderBook() {
  mount('screen-book');
  bookStep = 1;
  pickedTrain = null;
  fillOptions(document.getElementById('bookFrom'), RP.stations, 0);
  fillOptions(document.getElementById('bookTo'), RP.stations, 1);
  fillOptions(document.getElementById('bookClass'), RP.classes, 1);
  paintBookSteps();
  document.getElementById('bookForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const t = trainByNo(pickedTrain);
    const pnr = String(Math.floor(1e9 + Math.random() * 9e9));
    RP.trips.unshift({
      pnr, train: t.name, from: document.getElementById('bookFrom').value,
      to: document.getElementById('bookTo').value, date: bookData.date || 'Today',
      pax: bookData.paxName, cls: document.getElementById('bookClass').value,
      status: 'Confirmed', seat: 'B1 · ' + Math.floor(1 + Math.random() * 60),
    });
    toast(`Ticket booked — PNR ${pnr}.`);
    location.hash = '#/trips';
  });
}
const bookData = {};
function paintBookSteps() {
  const wrap = document.getElementById('bookSteps');
  if (wrap) wrap.innerHTML = [1, 2, 3, 4].map((n) =>
    `<span class="step ${n === bookStep ? 'active' : n < bookStep ? 'done' : ''}">${n}</span>`).join('');
}
function renderTrainList() {
  const list = document.getElementById('trainList');
  list.innerHTML = RP.trains.map((t) => `
    <label class="trainpick" data-testid="train-${t.no}">
      <input type="radio" name="train" value="${t.no}" onchange="pickTrain('${t.no}')">
      <div class="meta"><b>${t.name}</b> · ${t.no}<div class="muted">${t.dep} → ${t.arr} · ${t.dur}</div></div>
      <div class="price">${rupees(t.price)}</div>
    </label>`).join('');
}
window.pickTrain = function (no) {
  pickedTrain = no;
  [...document.querySelectorAll('.trainpick')].forEach((el) => el.classList.remove('sel'));
  document.querySelector(`[data-testid="train-${no}"]`)?.classList.add('sel');
};
window.bookNext = function (from) {
  const cur = app.querySelector(`[data-step="${from}"]`);
  if (from === 1) {
    const date = cur.querySelector('[name="date"]');
    if (!date.value) { toast('Pick a date of travel first.'); return; }
    bookData.date = new Date(date.value).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }
  if (from === 2 && !pickedTrain) { toast('Select a train to continue.'); return; }
  if (from === 3) {
    const inputs = [...cur.querySelectorAll('input[required]')];
    if (inputs.some((i) => !i.value.trim())) { toast('Please fill in all fields first.'); return; }
    bookData.paxName = cur.querySelector('[data-testid="pax-name"]').value;
    bookData.paxAge = cur.querySelector('[data-testid="pax-age"]').value;
    bookData.paxGender = document.getElementById('paxGender').value;
  }
  cur.hidden = true;
  bookStep = from + 1;
  app.querySelector(`[data-step="${bookStep}"]`).hidden = false;
  if (bookStep === 2) renderTrainList();
  if (bookStep === 4) paintBookReview();
  paintBookSteps();
};
function paintBookReview() {
  const t = trainByNo(pickedTrain);
  document.getElementById('bookReview').innerHTML = `
    <div class="review"><span>Train</span><b>${t.name} · ${t.no}</b></div>
    <div class="review"><span>Journey</span><b>${document.getElementById('bookFrom').value} → ${document.getElementById('bookTo').value}</b></div>
    <div class="review"><span>Date</span><b>${bookData.date}</b></div>
    <div class="review"><span>Class</span><b>${document.getElementById('bookClass').value}</b></div>
    <div class="review"><span>Passenger</span><b>${bookData.paxName} (${bookData.paxAge}, ${bookData.paxGender})</b></div>
    <div class="review"><span>Fare</span><b>${rupees(t.price)}</b></div>`;
}

// ---------- Check PNR ----------
function renderPnr() {
  mount('screen-pnr');
  document.getElementById('pnrForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const pnr = new FormData(e.target).get('pnr').trim();
    const trip = RP.trips.find((t) => t.pnr === pnr) || RP.trips[0];
    document.getElementById('pnrResult').innerHTML = `
      <h2 class="section-title">Status for PNR ${pnr}</h2>
      <div class="card">
        <div class="pnr-track">
          <div class="pnr-stat"><span class="dot"></span><div><b>${trip.train}</b><div class="muted">${trip.from} → ${trip.to} · ${trip.date}</div></div></div>
          <div class="pnr-stat"><span class="dot"></span><div>Booking status: <b class="up">${trip.status}</b></div></div>
          <div class="pnr-stat"><span class="dot"></span><div>Coach &amp; seat: <b>${trip.seat}</b></div></div>
        </div>
      </div>`;
    toast('PNR status fetched.');
  });
}

// ---------- Seat alerts ----------
function renderAlerts() {
  mount('screen-alerts');
  fillOptions(document.getElementById('alertTrain'), RP.trains.map((t) => `${t.name} · ${t.no}`), 0);
  fillOptions(document.getElementById('alertClass'), RP.classes, 1);
  document.getElementById('alertForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const train = document.getElementById('alertTrain').value;
    RP.alerts.push({ train, cls: document.getElementById('alertClass').value, date: new FormData(e.target).get('date') });
    toast('Seat alert set.');
    paintAlerts();
    e.target.reset();
    fillOptions(document.getElementById('alertTrain'), RP.trains.map((t) => `${t.name} · ${t.no}`), 0);
    fillOptions(document.getElementById('alertClass'), RP.classes, 1);
  });
  paintAlerts();
}
function paintAlerts() {
  const list = document.getElementById('alertList');
  if (!list) return;
  list.innerHTML = RP.alerts.length
    ? RP.alerts.map((a) => `<div class="row"><div><b>${a.train}</b><div class="muted">${a.cls} · ${a.date || 'any date'}</div></div><div class="right up">Watching</div></div>`).join('')
    : '<div class="empty">No active alerts.</div>';
}

// ---------- Trips ----------
function renderTrips() {
  mount('screen-trips');
  document.getElementById('tripList').innerHTML = RP.trips.map((t) =>
    `<div class="row"><div><b>${t.from} → ${t.to}</b><div class="muted">${t.train} · ${t.date} · ${t.cls}</div></div>
     <div class="right"><span class="pill">${t.status}</span> <div class="muted">PNR ${t.pnr}</div></div></div>`).join('');
}

// ---------- Router ----------
const routes = {
  '#/': renderHome,
  '#/book': renderBook,
  '#/pnr': renderPnr,
  '#/alerts': renderAlerts,
  '#/trips': renderTrips,
};
function route() {
  const r = routes[location.hash] || renderHome;
  r();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
window.addEventListener('DOMContentLoaded', route);
route();
