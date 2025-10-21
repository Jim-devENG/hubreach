export function logInfo(message, meta) {
    // Minimal structured logging
    const payload = { level: 'info', message, time: new Date().toISOString(), meta };
    // eslint-disable-next-line no-console
    console.log(JSON.stringify(payload));
}
export function logError(message, meta) {
    const payload = { level: 'error', message, time: new Date().toISOString(), meta };
    // eslint-disable-next-line no-console
    console.error(JSON.stringify(payload));
}
