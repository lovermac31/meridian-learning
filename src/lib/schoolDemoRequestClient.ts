import { SCHOOL_DEMO_SOURCE, type SchoolDemoField } from './schoolDemoRequestSchema';

export type SchoolDemoSubmitResult = { ok: boolean; error?: string; field?: SchoolDemoField };

/**
 * Send the school demo request to /api/get-started (the function's `school-demo` branch). The wait is bounded; the
 * server has its own shorter upstream deadlines. Never throws: a network failure comes back as { ok: false }.
 */
export async function submitSchoolDemoRequest(
  body: Record<string, unknown>,
  timeoutMs = 15_000,
): Promise<SchoolDemoSubmitResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch('/api/get-started', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, source: SCHOOL_DEMO_SOURCE }),
      signal: controller.signal,
    });
    if (response.ok) return { ok: true };
    const data = (await response.json().catch(() => ({}))) as { error?: unknown; field?: unknown };
    return {
      ok: false,
      error: typeof data.error === 'string' ? data.error : 'request_failed',
      field: typeof data.field === 'string' ? (data.field as SchoolDemoField) : undefined,
    };
  } catch {
    return { ok: false, error: 'network_error' };
  } finally {
    clearTimeout(timer);
  }
}
