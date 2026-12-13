type StringCallback = (value: string) => void;

const callbacks = new Map<string, StringCallback>();

export function registerModalCallback(cb: StringCallback): string {
  const id = `cb-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  callbacks.set(id, cb);
  return id;
}

export function invokeModalCallback(id: string, value: string): void {
  const fn = callbacks.get(id);
  if (fn) {
    callbacks.delete(id);
    fn(value);
  }
}

export function clearModalCallback(id: string): void {
  callbacks.delete(id);
}
