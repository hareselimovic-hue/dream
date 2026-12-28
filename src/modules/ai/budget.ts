/**
 * A hard ceiling on paid calls per day. In memory, so it counts per server
 * instance: enough for a private test, not for launch (docs/AI_ENGINE.md).
 */
const DEFAULT_DAILY_CALLS = 200;
let day = "";
let used = 0;

export function takeCall(now = new Date()): boolean {
  const today = now.toISOString().slice(0, 10);
  if (today !== day) {
    day = today;
    used = 0;
  }
  const limit = Number(process.env.AI_DAILY_CALLS ?? DEFAULT_DAILY_CALLS);
  if (!(used < limit)) return false;
  used += 1;
  return true;
}
