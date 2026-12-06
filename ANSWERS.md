
> A quick note before you read on: I typed this myself, in my own words and not using AI. I used AI inside the project (I'll be honest about exactly where), but these answers are me talking through what I actually did and why. Figured you'd rather read that.

# Answers

- **Name:** Deep Rakesh Tank
- **Email:** deeptank09@gmail.com
- **Phone** (optional): +91 8660386829


## 1. What did you need to research, and how did you do it?

Two things I didn't already know: how countertop shops actually price a job, and how this starter codebase was put together. I leaned on AI to do the digging for me and pull the research together. The gist that came realised that the material charged by the square foot, the finished edge by the linear foot, and flat fees for the labour heavy bits like sink cut outs. I went with sensible mid range numbers since they swing a lot by region.

## 2. How did you decide what to charge for, and how?

Once AI had done the analysing, the thing it made click for me was that I needed a formula to turn a drawn shape into a number, so I added **area × material rate + perimeter × edge rate + (sinks × cut-out fee)**. The counter is a width × depth rectangle, so area and perimeter fall straight out of those two inputs. I skipped waste factors and minimum charges on purpose, but more complexity than the time deserved. One choice I like: the rates live on the backend (`GET /api/pricing`), not hard-coded in the UI, so a shop could change the price list in one place.

## 3. How did you use AI? Where did it help, and how did you lead it?

I drove, it typed. I had it summarise the repo while I got the app running and formed my own view, then split the work into backend and frontend and gave it bounded tasks against my plan. Backend is rustier for me, so I leaned on it more there with exact specs, the quote logic and pricing model (`Pricing.cs`, `PricingController`, the migration) didn't exist, so I had it build them. Frontend is my stronger side, so I was hands-on the job page, a form that sends data in the exact shape the backend expects, and the live price. I also caught a couple of its mistakes, 404 on a stale pricing route and React Query refetching on every window focus.

## 4. What would you ask an industry expert to check or improve this?

Honestly, I don't have real industry knowledge here, so I'd mostly be checking my assumptions. If I had to assume, I'd ask whether a flat $/sqft is good enough or whether I should model slab size and waste (you often pay for a whole slab even when the counter uses part of it), minimum job charges, and whether edge pricing really scales purely by linear foot. Basically, is the shape of the formula right, and which numbers are off?

## 5. What did you leave out, and what would you work on next?

A few things I'd add with more time: proper input validation, some encryption on the APIs, and user-based login with JWT so jobs can be tied to who they came from. Plus things like protected routing for user based login, loading states, snackbars for updates, that kind of polish. The core works these are the next layers.

## How to run it

I work with Docker, so the moment I spotted the Dockerfile / compose setup I just ran it & came up first try. Commands again here for convenience:

```
docker compose up --build
```

Then open http://localhost:5173 (API on 5080, Swagger at http://localhost:5080/swagger).

Without Docker, in two terminals from the project folder:

```
cd backend/CounterQuote.Api
dotnet run
```

```
cd frontend
npm install
npm run dev
```

## What we should know to evaluate it

- Open a job from the **Jobs** list (or **New job**) — the job page is where the work is. Change width/depth, material, edge and sinks and the **price updates live**; **Save job** persists it and the price shows on the list.
- Rates come from the **backend** (`GET /api/pricing`), not the frontend.
- Conscious gaps (not oversights): rectangle only for now, and minimal UI. My working notes are in `mynote.md`.
