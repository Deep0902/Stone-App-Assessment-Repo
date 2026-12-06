// Geometry + pricing for a countertop quote.
// The counter is a simple rectangle given by width x depth (inches). The price
// rates come from the backend (see api.ts `Pricing`); this file only does the maths.

import type { Pricing } from './api';

// The limits the backend validates too — used to clamp the inputs in the UI.
export const LIMITS = {
  width: { min: 1, max: 144 },
  depth: { min: 1, max: 60 },
  sinks: { min: 0, max: 10 },
};

// Just the fields of a Job that describe the counter + options.
export interface Counter {
  width: number;
  depth: number;
  material: string;
  edge: string;
  sinks: number;
}

// Return the outline as a list of [x, y] points (inches), for the SVG.
export function outlinePoints(c: Counter): [number, number][] {
  const { width: w, depth: h } = c;
  return [[0, 0], [w, 0], [w, h], [0, h]];
}

// Area in square feet.
export function areaSqft(c: Counter): number {
  return (c.width * c.depth) / 144;
}

// Finished edge length in linear feet (the rectangle perimeter).
export function perimeterFt(c: Counter): number {
  return (2 * (c.width + c.depth)) / 12;
}

export interface Quote {
  area: number;
  perimeter: number;
  materialCost: number;
  edgeCost: number;
  sinkCost: number;
  total: number;
}

export function priceQuote(c: Counter, pricing: Pricing): Quote {
  const area = areaSqft(c);
  const perimeter = perimeterFt(c);
  const materialRate = pricing.materials[c.material] ?? 0;
  const edgeRate = pricing.edges[c.edge] ?? 0;

  const materialCost = area * materialRate;
  const edgeCost = perimeter * edgeRate;
  const sinkCost = Math.max(0, c.sinks) * pricing.sinkCutout;

  return {
    area,
    perimeter,
    materialCost,
    edgeCost,
    sinkCost,
    total: materialCost + edgeCost + sinkCost,
  };
}

export const money = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
