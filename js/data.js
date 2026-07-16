// Mock rail data for the Railpass demo. No backend — everything lives in memory
// and resets on reload. Realistic enough to document real booking flows.
window.RP = {
  stations: ['Mumbai Central', 'New Delhi', 'Chennai Central', 'Kolkata Howrah', 'Bengaluru City', 'Ahmedabad Jn', 'Pune Jn', 'Jaipur Jn'],
  classes: ['Sleeper (SL)', 'AC 3-Tier (3A)', 'AC 2-Tier (2A)'],
  trains: [
    { no: '12951', name: 'Rajdhani Express', dep: '16:35', arr: '08:15', dur: '15h 40m', price: 1845 },
    { no: '12009', name: 'Shatabdi Express', dep: '06:00', arr: '13:30', dur: '7h 30m', price: 1290 },
    { no: '12137', name: 'Punjab Mail', dep: '19:40', arr: '13:10', dur: '17h 30m', price: 745 },
    { no: '12621', name: 'Tamil Nadu Express', dep: '22:30', arr: '07:40', dur: '33h 10m', price: 1120 },
  ],
  trips: [
    { pnr: '8425179630', train: 'Duronto Express', from: 'Pune Jn', to: 'New Delhi', date: '12 Jul 2026', pax: 'Ronak Agrawal', cls: 'AC 3-Tier (3A)', status: 'Confirmed', seat: 'B2 · 34' },
  ],
  travellers: [
    { name: 'Ronak Agrawal', age: 33, gender: 'Male' },
  ],
  alerts: [],
};

window.rupees = (n) => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 0 });
window.trainByNo = (no) => window.RP.trains.find((t) => t.no === no) || {};
