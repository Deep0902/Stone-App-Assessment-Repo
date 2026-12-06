# My Notes — Counter Quote Assessment

## What this is (summary)

The repo is a **starter skeleton**, not a finished app. The actual task (from `README.md`)
is to build a tool that lets a countertop shop **draw a counter and see its price**.

What exists right now:
- **Backend** (.NET 8 + EF Core + SQLite): a `Job` with only `Id`, `CustomerName`, `Material`,
  `CreatedDate`. A `JobsController` with GET all / GET one / POST / PUT. Program.cs seeds two
  sample jobs and auto-applies migrations.
- **Frontend** (React 18 + TS + Vite + react-query + react-router): three screens —
  jobs list, new job form (customer + material dropdown), and a job detail page that is
  literally a placeholder: *"Your drawing and price go here."*
- Two xUnit tests (create + update round-trip).

**Bottom line: the two headline features — drawing a shape and showing a price — do not exist yet.**
Everything below is the gap between the skeleton and what the task asks for.

---

## The core gaps (these ARE the assignment)

### 1. No shape drawing
- `JobPage.tsx:17` is a placeholder. There is no canvas/SVG editor.
- README minimum: draw a **rectangle, an L, and a U**. Need a drawing surface where the user
  defines the counter outline (dimensions per segment, not just freehand at first).
- Plan: build an SVG/Canvas editor component. Start with parametric shapes (rectangle L/U with
  editable dimensions) since that's what's gradeable and maps cleanly to area/perimeter math.
  Optional stretch from README: angles/non-90° legs, bumpouts, freehand, >3 legs.

### 2. No pricing/quote logic
- Nothing computes a price. README wants price "based on what you learn about how shops charge."
- Need to research real countertop pricing (ANSWERS Q1 + Q2 ask for exactly this + a link).
- Typical model to implement: **price = material $/sqft × area** + **edge profile $/linear ft × perimeter**
  + **per-sink cutout** + **per-corner/seam** + maybe waste factor / minimum charge.
- These are the "things that affect the price": material, edges, corners, sinks (README line 9).

### 3. Data model is too thin to save a real job
- `Job` only stores name + material. It cannot store the drawn geometry, edge selections,
  sink count, or the computed price.
- Need to extend the model (per DEVELOPMENT.md migration steps): e.g. shape definition
  (JSON of segments/points), material, edge profile, sink count, computed price, dimensions.
- Decision to make: store geometry as a JSON column on Job vs. a related table. JSON column is
  simplest for this scope and avoids the `.Include`/`SetValues` complexity DEVELOPMENT.md warns about.
- Remember the migration workflow (DEVELOPMENT.md): new required fields need defaults; add to
  `api.ts` type too; `PUT` replaces the whole job so send every field.

---

## Smaller issues / observations

### Backend
- **No input validation beyond `[Required]` on CustomerName.** Material is free string, no range
  checks. Fine for now but worth a note when adding price fields (no negative dimensions etc.).
- **PUT does a full replace** (`SetValues`) — documented, but the frontend has no edit UI at all
  yet, so `updateJob` in `api.ts:27` is currently unused/dead until an edit screen exists.
- **Seed data** (Program.cs:23) adds samples only when table is empty — fine, but samples have
  no geometry/price, so they'll look empty in any new detail view. May want richer seeds.
- **No DELETE endpoint** — can't remove a job. Minor, but a real tool would want it.
- `GetAll` returns full Job objects; once geometry JSON is added this could get heavy for a list.
  Consider a slim list DTO later (not required for assessment scope).

### Frontend
- **No loading/empty states polish** — `JobsPage` shows "Loading…" and an empty table with no
  "no jobs yet" message. UI/UX is explicitly graded (README line 5).
- **No form validation feedback** beyond the browser `required` attribute.
- **Job detail page shows almost nothing** — needs the whole drawing + quote experience.
- Styling is minimal (`index.css`) — functional but plain. Attention-to-detail/UI is graded,
  so some visual care on the canvas, quote breakdown, and layout will matter.
- No way to edit an existing job from the UI (no route/button to edit), and no delete.

### Tests
- Only 2 backend tests. No tests for GET-one/404, PUT/404, validation, and (once added) no
  pricing-calculation tests. **Pricing math is the ideal thing to unit-test** — cheap to test,
  high value, shows attention to detail.
- No frontend tests at all (acceptable for scope, but worth mentioning).

### Docs / housekeeping
- `bin/`, `obj/` build artifacts and `data/app.db*` are present in the working folder. README says
  to zip WITHOUT `node_modules`, `bin`, `obj`. Check `.gitignore` covers these before zipping.
  The committed `data/app.db` will carry stale sample data into the fresh-unzip run — decide
  whether to ship it or let it regenerate.
- `ANSWERS.md` is still the blank template — needs filling (name/email + the 5 questions +
  run steps + screenshots) as the final step.

---

## Suggested plan of action (order)

1. **Research pricing** (for ANSWERS Q1/Q2) — how shops really charge: $/sqft by material,
   edge profiles per linear ft, sink cutouts, min charges. Capture 1–2 links.
2. **Extend the data model** — add fields to `Job` (geometry JSON, edge, sinks, price, dims),
   create a migration, update `api.ts` type.
3. **Build the drawing editor** — SVG-based, parametric Rectangle / L / U first with editable
   dimensions; render area + perimeter.
4. **Build the pricing engine** — pure function: geometry + material + edges + sinks → price,
   with a clear line-item breakdown shown in the UI. Unit-test it.
5. **Wire the job detail page** — draw + configure + live price; save back via PUT (needs full-object
   send). Add an edit flow and ideally a delete.
6. **Polish UI/UX** — quote breakdown card, material/edge pickers, empty/loading states, responsive.
7. **Stretch (optional)** — angles/non-90° legs, bumpouts, freehand, >3 legs.
8. **Fill ANSWERS.md + screenshots + verify fresh-unzip run.**

## Open questions for me to decide later
- Geometry storage: single JSON column on `Job` vs. related table? (Leaning JSON column.)
- Units: inches vs. cm? US countertop pricing is per sqft / linear ft → inches is natural.
- How far into the "optional" stretch goals to go given the "few hours" guidance.
- Ship the seeded `data/app.db` or ship empty and let it regenerate on first run?

---

# WHAT I ACTUALLY DID (implementation log)

## The goal I set
Solve the two headline gaps — **draw a counter** and **see its price** — with the
smallest amount of code that actually works. Frontend-first. Keep backend untouched
(no .NET SDK is installed on this machine, so I can't generate/run EF migrations or
build the backend anyway — confirmed `dotnet` is missing). Skip tests. Minimal UI.

## Key decision: no backend change
Instead of adding a geometry/price column + migration (which I couldn't build or run
here), the drawn design is saved **per job in the browser via `localStorage`**
(key `job-design-<id>`). This makes the feature work end-to-end — draw, price, reload,
it's still there — without touching the DB schema or the controller. The backend stays
exactly as the starter shipped it. This is the honest, acknowledged trade-off (see
"Still open / not done" below).

## How I implemented it

**New file: `frontend/src/quote.ts`** — the whole geometry + pricing engine, kept simple:
- `Design` type: shape kind + a handful of inch dimensions + material/edge/sinks.
- Shapes are axis-aligned. `outlinePoints()` returns the polygon for `rectangle`, `L`
  (notch cut from a corner) and `U` (notch cut into the top edge).
- `areaSqft()` = bounding area minus the notch; `perimeterFt()` = sum of polygon edges.
- Pricing = `material $/sqft × area` + `edge $/linear ft × perimeter` + `sinks × $125`.
  Rates: Granite 55 / Quartz 70 / Marble 90 per sqft; edges Eased 0 / Bevel 10 /
  Bullnose 15 / Ogee 20 per lin ft. One flat sink cutout. No waste factor / minimums —
  kept deliberately simple.

**Rewrote `frontend/src/pages/JobPage.tsx`** (was the "your drawing goes here" placeholder):
- Shape picker (Rectangle / L / U) that draws the outline as a scaled **SVG polygon**.
- Dimension inputs (width, depth, and cut-out width/depth for L and U).
- Option inputs: material, edge profile, sink count.
- A live **price breakdown table** (material / edge / sinks / total) that recomputes
  on every change.
- Loads/saves the design to `localStorage`.

**`frontend/src/index.css`** — added a small block of styles for the new elements
(chips, drawing box, field rows, quote table). Minimal, not a design pass.

## What I did NOT touch
- Backend: `Job` model, `JobsController`, migrations, `Program.cs` — all unchanged.
- `frontend/src/api.ts`, `JobsPage.tsx`, `NewJobPage.tsx`, `main.tsx` — unchanged.
- No tests added (as requested).

## Verified
- `npm run build` in `frontend/` passes: `tsc --noEmit` type-check clean + `vite build`
  succeeds (88 modules, built OK). Did not run the dev server here.

## Still open / not done (intentional)
- **Design isn't persisted in the database** — it lives only in the browser. Proper
  persistence would need a JSON column on `Job` + a migration (couldn't run EF here).
  This is the known backend gap.
- Price isn't stored on the job, so the jobs list still shows only customer + material.
- No edit/delete of the job record itself; no server-side validation of dimensions.
- Only rectangle/L/U (the README minimum). No angles/bumpouts/freehand (the optional set).
- No UI/UX polish, no tests — left out on purpose per the brief.

---

# ROUND 2 — BACKEND APIs, SAVING & SERVER-DRIVEN PRICING (implementation log)

## The goal I set
Move the design + price off the browser and into the backend: real create/edit/save
via the API, server-side validation so dimensions can't go silly, and the price rates
served by the backend instead of hard-coded in the frontend. Keep it simple and in the
same style the starter already uses (EF models, data annotations, controllers).

> Note: there is no .NET SDK on this machine, so I could **not** compile/run the backend
> or run `dotnet ef` here. I wrote the C# and the migration **by hand in the project's
> exact generated format**. It needs a real `dotnet run` (or Docker) to confirm.

## What I planned
1. Add the drawing fields to the `Job` model as plain columns (one per thing) so
   `[Range]` validation works and the data is readable in SQLite.
2. Add a migration for those columns (defaults so existing rows stay valid).
3. Serve the price list from the backend (`GET /api/pricing`).
4. Point the frontend at the API: save the design through the existing `POST`/`PUT`,
   and read the rates from `/api/pricing` instead of the hard-coded table.

## How I implemented it

### Backend
- **`Models/Job.cs`** — added `Shape`, `Width`, `Depth`, `NotchWidth`, `NotchDepth`,
  `Edge`, `Sinks`, `Price`. Each dimension has a realistic `[Range]`:
  width 1–144 in, depth 1–60 in, cut-outs 0–144 / 0–60, sinks 0–10. Sensible C#
  defaults (72×25 rectangle, Eased edge) so a bare create still passes validation.
- **Validation is automatic** — `[ApiController]` turns a failed `[Range]` into a 400
  with an `errors` object, which the frontend's `api.ts` already parses and shows. So
  "can't exceed width/depth" is enforced **server-side** (and also clamped in the UI).
- **`Migrations/20261128000000_AddCounterDesign.cs` (+ `.Designer.cs`)** — hand-written
  `AddColumn`/`DropColumn` for the new fields, with default values, matching the format
  of the generated `Initial` migration. Updated **`AppDbContextModelSnapshot.cs`** to
  include the new properties. `Program.cs` already calls `db.Database.Migrate()`, so this
  applies on next start and keeps existing data.
- **`Models/Pricing.cs` + `Controllers/PricingController.cs`** — a `GET /api/pricing`
  endpoint returning material $/sqft, edge $/linear ft and the sink cut-out price. One
  place on the server owns the rates.
- **Create/Edit/Save APIs** — I did **not** need new endpoints: the starter's
  `POST /api/jobs` (create) and `PUT /api/jobs/{id}` (edit/save) now carry the whole
  design because the model binds the new fields. The job page saves via `PUT`.

### Frontend
- **`api.ts`** — extended `Job` with the new fields, added a `Pricing` type and
  `getPricing()`.
- **`quote.ts`** — now imports the rates from the backend: `priceQuote(counter, pricing)`
  takes the server's `Pricing` instead of a hard-coded table. Added a `LIMITS` object
  (mirrors the backend ranges) used to clamp inputs in the UI.
- **`pages/JobPage.tsx`** — dropped the localStorage approach. It now loads the job from
  the API, fetches `/api/pricing`, edits an in-memory copy, clamps inputs to the limits,
  and has a **Save job** button that `PUT`s the job (with the computed price) back to the
  server. Server validation errors surface above the button.
- **`pages/JobsPage.tsx`** — added a **Price** column so the saved price shows in the list.

## Verified
- `npm run build` (frontend) passes: type-check clean + `vite build` OK.
- Backend: **not** compiled/run here (no SDK). Hand-written migration and C# follow the
  existing generated format but should be confirmed with `dotnet run` / Docker, and by
  checking the migration applies to a fresh `data/app.db`.

## Still open / not done
- Backend not compile-verified on this machine (no .NET SDK).
- `NewJobPage` still only sets customer + material (design is added on the job page) —
  fine, backend defaults cover the rest.
- No DELETE endpoint; no tests (skipped per the brief); still only rectangle/L/U.

---

# ROUND 3 — DROP SHAPES, KEEP WIDTH x DEPTH ONLY

## What I was asked
Remove the shape functionality entirely. No Rectangle / L-shape / U-shape presets, no
cut-out (notch) fields — the counter is just **width x depth**. Remove everything related.

## What I changed
- **`quote.ts`** — dropped `ShapeKind` and the `shape`/`notchWidth`/`notchDepth` fields.
  `Counter` is now width/depth/material/edge/sinks. Geometry is a plain rectangle:
  `area = w×d`, `perimeter = 2(w+d)`. Removed the notch limits.
- **`pages/JobPage.tsx`** — removed the shape picker (chips) and the cut-out inputs;
  the card now just shows the rectangle drawing + Width/Depth. Options and price unchanged.
- **`api.ts`** — removed `shape`, `notchWidth`, `notchDepth` from the `Job` type.
- **`index.css`** — removed the now-unused `.row` / `.chip` / `.chip-on` styles.
- **Backend `Models/Job.cs`** — removed the `Shape`, `NotchWidth`, `NotchDepth` columns.
  Kept `Width`, `Depth` (with their `[Range]` validation), `Edge`, `Sinks`, `Price`.
- **Migration + Designer + snapshot** — removed the three dropped columns from the
  `AddCounterDesign` migration (Up/Down) and both model snapshots, so the schema matches.

## Verified
- Frontend `npm run build` passes.
- Grep across source for shape/notch/rectangle/chip: only hits left are the README task
  spec (not mine to edit) and a harmless "simple rectangle" comment.
- Backend still not compiled here (no .NET SDK). If a DB already applied the old
  `AddCounterDesign`, delete `data/app.db*` for a clean schema (per DEVELOPMENT.md).
