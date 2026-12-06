export interface Job {
  id: number;
  customerName: string;
  material: string;
  width: number;
  depth: number;
  edge: string;
  sinks: number;
  price: number;
  createdDate: string;
}

// Rates served by the backend (GET /api/pricing).
export interface Pricing {
  materials: Record<string, number>;
  edges: Record<string, number>;
  sinkCutout: number;
}

// A new job only needs a customer and material; the backend fills in sensible
// defaults for the rest, and the drawing is added afterwards on the job page.
export type NewJob = Pick<Job, 'customerName' | 'material'>;

async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => null);
    const reasons = problem?.errors ? Object.values(problem.errors).flat().join(' ') : '';
    throw new Error(reasons || `Request failed (${response.status})`);
  }
  return response.json();
}

export const getJobs = () => request<Job[]>('/api/jobs');
export const getJob = (id: number) => request<Job>(`/api/jobs/${id}`);
export const createJob = (job: NewJob) => request<Job>('/api/jobs', 'POST', job);
export const updateJob = (job: Job) => request<Job>(`/api/jobs/${job.id}`, 'PUT', job);
export const getPricing = () => request<Pricing>('/api/pricing');
