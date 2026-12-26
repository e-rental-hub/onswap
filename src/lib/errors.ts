/** The server's message for a failed request, and any extra details it sent. */
export function apiError(err: unknown, fallback: string): { message: string; data: Record<string, unknown> } {
  const data = (err as { response?: { data?: Record<string, unknown> } })?.response?.data ?? {};
  return { message: typeof data.message === 'string' ? data.message : fallback, data };
}
