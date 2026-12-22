# PulseNote: Product Planning and Pricing Tool

Innovation & Entrepreneurship, Assignment 2.

**Live link:** _add your GitHub Pages link_
**Demo video:** _add your video link_

## The product
PulseNote is an offline-first AI smartwatch for field technicians, warehouse leads and nurses, for voice-to-structured shift notes and hands-free safety alerts. This app plans the product; it is not the watch software.

## Features
- Idea board: add, edit, delete (includes PulseNote, SnapNote clip-on AI voice recorder pin, and CalmNest)
- Weighted scorecard with custom criteria and a winner sensitivity test
- Seven-stage tracker with Go, Hold and Stop gates
- Pricing calculator with competitor comparison
- Internal and external pricing factors checklist with live counter
- SVG break-even chart linked to direct, indirect or dual distribution
- One-page printable summary
- Auto-save in localStorage, JSON export, demo data reset

## Run it
Built with HTML, CSS and JavaScript, with no backend or build step. Open `index.html` in a browser. Fonts come from Google Fonts, with system fallbacks offline.

## Calculations
- Weighted score = sum(score × weight) / sum(weights)
- Full unit cost = variable cost + fixed costs / expected volume
- Margin = (price − full unit cost) / price
- Average revenue per unit = price × (1 − reseller share × reseller cut)
- Break-even units = fixed costs / (average revenue − variable cost), rounded up

## Assumptions and limits
Costs, scores and volumes are illustrative estimates, not market research. Direct selling costs are not modelled.
```[cite: 2]