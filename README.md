# Railpass 🚆

A fictional **train-ticket booking** web app — a demo codebase for [Nowik](https://github.com/ronak-ag19/nowik) to generate Help Center articles from.

Not a real railway service. All data is mock and resets on reload.

## Flows a user can complete
- **Book a ticket** — a 4-step wizard: choose journey → select a train → passenger details → review & pay.
- **Check PNR status** — enter a PNR to see booking status, coach and seat.
- **Set a seat alert** — get notified when seats open on a fully-booked train.
- **My trips** — view upcoming and past bookings.

## Tech
Plain HTML/CSS/vanilla JS single-page app — hash-routed, no build step, served straight from GitHub Pages. Interactive elements carry `data-testid` attributes so a tool can drive the real UI for screenshots and video.

```
index.html      screen templates + layout
css/styles.css  styling
js/data.js      mock trains / trips / travellers
js/app.js       router + flow logic
```
