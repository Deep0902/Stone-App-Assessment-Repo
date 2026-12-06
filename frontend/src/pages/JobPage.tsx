import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { type Job, getJob, getPricing, updateJob } from '../api';
import { LIMITS, money, outlinePoints, priceQuote } from '../quote';

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, Number.isFinite(v) ? v : min));

export function JobPage() {
  const id = Number(useParams().id);
  const queryClient = useQueryClient();

  const { data: loaded, error } = useQuery({ queryKey: ['jobs', id], queryFn: () => getJob(id) });
  const { data: pricing } = useQuery({ queryKey: ['pricing'], queryFn: getPricing });

  // Editable copy of the job.
  const [job, setJob] = useState<Job | null>(null);
  useEffect(() => {
    if (loaded && !job) setJob(loaded);
  }, [loaded, job]);

  const save = useMutation({
    mutationFn: updateJob,
    onSuccess: (saved) => {
      setJob(saved);
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });

  if (error) return <p className="errors">{error.message}</p>;
  if (!job || !pricing) return <p>Loading…</p>;

  const set = (changes: Partial<Job>) => setJob({ ...job, ...changes });
  const quote = priceQuote(job, pricing);

  // Scale the shape to fit the drawing box.
  const pts = outlinePoints(job);
  const maxX = Math.max(...pts.map((p) => p[0]), 1);
  const maxY = Math.max(...pts.map((p) => p[1]), 1);
  const scale = Math.min(380 / maxX, 240 / maxY);
  const pad = 16;
  const polygon = pts.map(([x, y]) => `${x * scale + pad},${y * scale + pad}`).join(' ');

  return (
    <>
      <h1>{job.customerName}</h1>
      <p className="muted">Job #{job.id}</p>

      <section className="card">
        <h2>Counter</h2>

        <svg className="drawing" viewBox={`0 0 ${380 + pad * 2} ${240 + pad * 2}`}>
          <polygon points={polygon} fill="#dbe7f3" stroke="#1d5fa8" strokeWidth={2} />
        </svg>

        <div className="fields">
          <label>
            Width (in)
            <input type="number" min={LIMITS.width.min} max={LIMITS.width.max} value={job.width}
              onChange={(e) => set({ width: clamp(+e.target.value, LIMITS.width.min, LIMITS.width.max) })} />
          </label>
          <label>
            Depth (in)
            <input type="number" min={LIMITS.depth.min} max={LIMITS.depth.max} value={job.depth}
              onChange={(e) => set({ depth: clamp(+e.target.value, LIMITS.depth.min, LIMITS.depth.max) })} />
          </label>
        </div>
      </section>

      <section className="card">
        <h2>Options</h2>
        <div className="fields">
          <label>
            Material
            <select value={job.material} onChange={(e) => set({ material: e.target.value })}>
              {Object.keys(pricing.materials).map((m) => <option key={m}>{m}</option>)}
            </select>
          </label>
          <label>
            Edge profile
            <select value={job.edge} onChange={(e) => set({ edge: e.target.value })}>
              {Object.keys(pricing.edges).map((ed) => <option key={ed}>{ed}</option>)}
            </select>
          </label>
          <label>
            Sinks
            <input type="number" min={LIMITS.sinks.min} max={LIMITS.sinks.max} value={job.sinks}
              onChange={(e) => set({ sinks: clamp(+e.target.value, LIMITS.sinks.min, LIMITS.sinks.max) })} />
          </label>
        </div>
      </section>

      <section className="card">
        <h2>Price</h2>
        <table className="quote">
          <tbody>
            <tr>
              <td>Material — {job.material}, {quote.area.toFixed(1)} sq ft</td>
              <td>{money(quote.materialCost)}</td>
            </tr>
            <tr>
              <td>Edge — {job.edge}, {quote.perimeter.toFixed(1)} lin ft</td>
              <td>{money(quote.edgeCost)}</td>
            </tr>
            <tr>
              <td>Sink cut-outs — {job.sinks}</td>
              <td>{money(quote.sinkCost)}</td>
            </tr>
            <tr className="total">
              <td>Total</td>
              <td>{money(quote.total)}</td>
            </tr>
          </tbody>
        </table>
      </section>

      {save.error && <p className="errors">{save.error.message}</p>}
      <button
        type="button"
        className="button"
        disabled={save.isPending}
        onClick={() => save.mutate({ ...job, price: Math.round(quote.total) })}
      >
        {save.isPending ? 'Saving…' : 'Save job'}
      </button>
      {save.isSuccess && !save.isPending && <span className="muted"> Saved.</span>}
    </>
  );
}
