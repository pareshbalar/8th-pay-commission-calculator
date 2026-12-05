# 8th Pay Commission Calculator

An independent salary, pension and arrears calculator for Indian Central Government
employees under the 8th Central Pay Commission.

**Live: https://8thpay.pages.dev** · also in Hindi at **https://8thpay.pages.dev/hi/**

Static site. No framework, no runtime dependencies, no tracking, no cookies, no
backend. Every calculation runs in your browser and nothing you type leaves it.

---

## Why this exists

Search for an 8th Pay Commission calculator and almost every result applies a
fitment factor of **2.86**. That figure has no official source — it circulates
because it circulates.

Worse, almost none of them explain the thing that decides the answer:

> **A fitment factor is mostly dearness allowance you are already being paid.**

When a pay commission is implemented, your existing basic pay is multiplied by the
fitment factor — and at the same moment your DA is merged into that new basic and
reset to zero. So most of the multiplier is bookkeeping, not a raise. Only the part
above the absorption is a real increase:

```
real increase = fitment factor ÷ (1 + DA at reference date) − 1
```

DA on the 8th CPC reference date of 1 January 2026 was **60%**, so **1.60 is the
break-even point**. A factor of exactly 1.60 leaves you with the same money,
relabelled.

Run the circulating figures through that and the problem is obvious:

| Factor | Real increase | Assessment |
|-------:|--------------:|------------|
| 1.83   | **+14.4%**    | JPMorgan's projection — matches the 7th CPC's real 14.2% |
| 2.00   | +25.0%        | Better than any commission since the 5th |
| 2.57   | +60.6%        | The 7th CPC's own factor, at today's much lower DA |
| 2.86   | **+78.7%**    | The figure most repeated in the media |
| 3.83   | +139.4%       | The staff-side union demand |

The most generous commission in Indian history, the 5th, delivered about **+37%**.
The 7th delivered **+14.2%** from a headline factor of 2.57, because 2.25 of it
merely absorbed the 125% DA running in 2016.

This site shows the real increase next to every headline number. That's the whole
point of it.

## What's verifiable here

`calc.js` is the single source of truth for every rate and dataset:

- `DA` / `MERGE` — current dearness allowance and the absorption base
- `LEVELS` — the 7th CPC pay matrix, 19 levels
- `SCENARIOS` — every fitment factor modelled, with its rationale
- `HISTORY` — all eight Central Pay Commissions since 1946, with the DA each
  absorbed and the real increase each delivered
- `PENSION` — minimum pension, ordinary and family pension rates
- `compute()` / `pension()` / `real()` — the arithmetic itself

Where a historical pay structure had no single fitment factor, the history table
renders `—` rather than inventing a number to fill the column.

## Build

The site is 17 pages across two languages sharing one masthead, nav, ticker and
footer. Everything shared lives in `build.py`; each page supplies only its body.

```
content/en/*.html   page bodies, English
content/hi/*.html   page bodies, Hindi
pages.py            manifest: titles, descriptions, URLs, hreflang
build.py            shared chrome + sitemap generation
calc.js             rates, datasets, arithmetic
page.js             page behaviour and UI strings for both languages
s.css               design system

python build.py     regenerates all pages + sitemap.xml
```

**Do not edit the generated `.html` files at the root or in `hi/`** — they are
build output and will be overwritten.

### Changing a rate

Rates live in exactly one place: the top of `calc.js`. Change it there and run
`python build.py`; every page updates. Prose that quotes a figure is not
auto-generated, so after a rate change also grep `content/` for the old number.

## Accuracy

Figures are reviewed whenever anything material changes — a DA revision, a
commission announcement, a change to the expected implementation date, or a
credible new projection. Corrections are dated in the update log at
[/about](https://8thpay.pages.dev/about).

Nothing here has official standing. The 8th Central Pay Commission has not
announced a fitment factor, pay matrix, allowance structure or implementation
date. For authoritative information see the commission's own site,
[8cpc.gov.in](https://8cpc.gov.in), and official gazette notifications.

## Licence

MIT — see [LICENSE](LICENSE).
