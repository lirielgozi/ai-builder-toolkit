<h1 align="center">Bin night</h1>

<h3 align="center">One look before bed tells you which bins to put out.</h3>

<p align="center">
  <img alt="Node 20 or later" src="https://img.shields.io/badge/Node-20%2B-17a673">
  <img alt="Packages to install: none" src="https://img.shields.io/badge/Packages-none-1f55e6">
  <img alt="Tests: node --test" src="https://img.shields.io/badge/Tests-node%20----test-56657a">
</p>

<p align="center">
  <img src="docs/images/tonight.webp" alt="The page on 10 March: food and plastic go out tonight, with the next five pickups beside it" width="100%">
</p>

## At a glance

| Question | Answer |
|---|---|
| **Where do the dates come from?** | [`schedule.json`](schedule.json): the bins, the pickup days and the holidays that move them |
| **What if I open it on another day?** | Add a date to the address, such as `?date=2026-03-10` |
| **Does it work on a phone?** | Yes, the pickups move below the bins |

## Run it

You need Node 20 or later. There is nothing to install.

```bash
npm start
```

Then open <http://localhost:4173>. To use another port, set `PORT`.

## Make it yours

Change [`schedule.json`](schedule.json). Each pickup has a first date and the number of days between two pickups.

```json
{ "bin": "paper", "first": "2026-01-07", "everyDays": 14 }
```

`moved` holds the holidays. The left date is the usual day and the right one is the new day.

## How it works

```mermaid
flowchart LR
  A["schedule.json<br/>bins, days, holidays"] --> B["schedule.js<br/>finds the pickups"]
  B --> C["app.js<br/>draws the page"]
  D["today's date<br/>or ?date="] --> C
  classDef data fill:#CFE5FB,stroke:#1F55E6,color:#1B1530
  classDef code fill:#D5F2E6,stroke:#17A673,color:#1B1530
  class A,D data
  class B,C code
```

## Tests

`npm test` runs four checks on the dates, one of them for a holiday.

## Known gaps

- The pickup days are typed by hand. Nothing reads them from a council site.
- It shows the page only. It does not send a reminder.
