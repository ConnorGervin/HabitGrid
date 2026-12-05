# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Just the owner, on their own devices (a phone and a computer). No other users are planned.

## Product Purpose

A simple weekly habit grid. Habits are rows and days are columns; you tick a box to record a day, and move between weeks. Success means ticking habits and seeing the week at a glance.

## Positioning

Your habit data is one plain JSON file in a private GitHub repo that you own. The app works offline and syncs when you're back online. It needs no account or sign-up.

## Operating Context

- Used as an installed app on an Android phone (Chrome, Add to Home screen) and as an installed app on a desktop (Chrome or Edge).
- Set up once with free services: Vercel (hosting and sync), a private GitHub data repo, and cron-job.org (reminder schedule).
- Settings holds the sync token, reminders, and Download JSON / Import JSON.

## Capabilities and Constraints

- Habits (by id) and checks (by habit and date) merge per record; the newest edit wins; deletions are kept as tombstones so offline edits never silently vanish.
- Optional Web Push reminders per habit, at a time you choose. Reminders run on a 15-minute schedule, so they can arrive up to 15 minutes late.
- Reminders work on Android Chrome and desktop Chrome or Edge. On iPhone they need the app installed to the home screen (iOS 16.4+).
- The sync token is stored in each device's browser. Anyone with it can read and change the habits.
- The file format is documented in `shared/doc.js`.

## Evidence on Hand

- Screenshots of earlier screens: `docs/design/team-design-1-editor.webp`, `team-design-2-archived.png`, `team-design-3-reorder.webp`.
- No testimonials, customers, case studies, or benchmarks exist. Do not invent any.

## Product Principles

- Your data stays yours: plain JSON in your own repo, downloadable at any time.
- Offline first: every change is saved on the device before it syncs.
- Keep the weekly grid simple; add features only when they serve ticking habits.
- Reminders are optional and set per habit.
- It stays free to run on free tiers, with no credit card.
