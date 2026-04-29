# STS Mooring Load Analysis — 3D Interactive Tool

A Vite + React + Three.js application that reverse-engineers the OCIMF
publication **_Mooring Load Analysis during Ship to Ship Transfer Operations_
(First edition, April 2022)** into a live, interactive 3D tool.

You feed in:

- ship particulars (Mother + Daughter, or Ship-to-Berth)
- bollard layout
- fender library and positions
- mooring line / tail material, MBL, arrangement (H–FB–AB–S + springs)
- environment (wind, current, waves Hs/Tp/direction, water depth, separation)

You get back:

- a 3D side-by-side mooring view (catenary lines coloured by `% WLL`)
- the OCIMF-style **polar plot** of Hs threshold vs wave direction (Tp curves)
- the matching **threshold table** (Hs by direction × Tp)
- a **summary panel** — most-likely failure, favourable / avoid directions,
  period sensitivity, the limiting line at the current environment

The compute engine is a **lookup + analytical hybrid**: when the input
combination matches one of the 24 OCIMF design configurations the published
table is used directly; otherwise a quasi-static MEG4-style force model is
blended with the nearest baseline.

## Run it

```bash
npm install
npm run dev          # opens http://localhost:5173
npm run build        # production build into ./dist
```

## File map

| Path | Purpose |
|------|---------|
| `src/data/ships.js`      | OCIMF Tables 3.1a/b ship particulars + mooring arrangements |
| `src/data/ropes.js`      | Rope catalogue (IWRC, HMPE, PES, PP/PES, Nylon) — WLL %, EA |
| `src/data/fenders.js`    | Pneumatic + cone fender library, default fender layout |
| `src/data/thresholds.js` | Encoded Hs(direction, Tp) tables from OCIMF §3.4.1 + Tables 2.1/2.2 |
| `src/lib/geometry.js`    | Ship placement, default bollard layout, mooring line geometry |
| `src/lib/analytics.js`   | Wind/current/wave forces, line-load distribution, threshold solver |
| `src/lib/lookup.js`      | Lookup → nearest-baseline → analytical fallback |
| `src/components/scene/*` | Three.js scene (Ship, Berth, Bollard, Fender, MooringLine, Water) |
| `src/components/forms/*` | Tabbed control panel forms |
| `src/components/output/*`| Polar plot, threshold table, summary panel |
| `src/App.jsx`            | Orchestration |
| `src/store.js`           | Zustand global state |

## What the tool is — and is not

✅ A teaching / what-if workbench faithful to the OCIMF document layout
   (polar plot, table, summary block).
✅ A live 3D visualisation of the mooring layout that scales with ship
   particulars and rope arrangement.
✅ An analytical sandbox to play with rope grade, line counts, fender size
   and observe directional sensitivity.

⚠️ **Not** a substitute for a full dynamic mooring analysis. The OCIMF
   document is itself indicative; this tool is for screening, training and
   pre-planning only. Always combine with vessel-specific MSMP and live
   metocean forecasting.

## Reference

Oil Companies International Marine Forum (OCIMF), *Mooring Load Analysis
during Ship to Ship Transfer Operations*, First edition April 2022 — study
conducted by HR Wallingford in collaboration with OCIMF.
# Sts-Mooring-Demo
