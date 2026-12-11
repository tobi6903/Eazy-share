// Activity logging: one timestamped line per event, e.g.
//   2026-11-24T17:03:00.123Z transfer.sent id="3f2a9c1e" name="trip.zip" files=3 to=1
// Lines carry names and counts only, never file paths or file contents.

export type LogDetails = Record<string, string | number | boolean | undefined>;

export interface Logger {
  info(event: string, details?: LogDetails): void;
}

/** Discards everything (the default, so library code never has to check for a logger). */
export const nullLogger: Logger = { info: () => undefined };

/** First 8 characters of an id: enough to match lines up, short enough to read. */
export const shortId = (id: string): string => id.slice(0, 8);

export function formatLine(now: Date, event: string, details: LogDetails = {}): string {
  const fields = Object.entries(details)
    .filter(([, value]) => value !== undefined)
    // JSON.stringify quotes strings and escapes newlines, so a hostile device name can't forge a log line.
    .map(([key, value]) => `${key}=${typeof value === 'string' ? JSON.stringify(value) : String(value)}`);
  return [now.toISOString(), event, ...fields].join(' ');
}

export function createLogger(write: (line: string) => void = console.log, clock: () => Date = () => new Date()): Logger {
  return { info: (event, details) => write(formatLine(clock(), event, details)) };
}
