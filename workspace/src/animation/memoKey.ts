/** Value key for a timeline memo: the numbers that determine the timeline, `-0` kept apart from `0`, never object identity. */
export function numberKey(values: readonly number[]): string {
  let key = "";
  for (let index = 0; index < values.length; index += 1) {
    const value = values[index]!;
    key += (index === 0 ? "" : ",") + (Object.is(value, -0) ? "-0" : String(value));
  }
  return key;
}

/** Bounded insertion-ordered memo: a hit moves the entry to the newest end, an insert past `limit` drops the oldest. */
export class LruMemo<V> {
  private readonly entries = new Map<string, V>();
  private readonly limit: number;
  constructor(limit: number) {
    this.limit = limit;
  }

  get(key: string): V | undefined {
    const value = this.entries.get(key);
    if (value === undefined) return undefined;
    this.entries.delete(key);
    this.entries.set(key, value);
    return value;
  }

  set(key: string, value: V): V {
    this.entries.set(key, value);
    if (this.entries.size > this.limit) this.entries.delete(this.entries.keys().next().value!);
    return value;
  }
}
