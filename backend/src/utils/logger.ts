export function logInfo(message: string, meta?: unknown): void {
  // Minimal structured logging
  const payload = { level: 'info', message, time: new Date().toISOString(), meta };
  // eslint-disable-next-line no-console
  console.log(JSON.stringify(payload));
}

export function logError(message: string, meta?: unknown): void {
  const payload = { level: 'error', message, time: new Date().toISOString(), meta };
  // eslint-disable-next-line no-console
  console.error(JSON.stringify(payload));
}


