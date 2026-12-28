export type Status = 'saved' | 'saving' | 'failed';

export function createAutosave<T>(save: (value: T) => Promise<unknown>, onStatus: (s: Status) => void, delay = 800, maxWait = 5000) {
  let pending: { value: T } | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let limit: ReturnType<typeof setTimeout> | undefined;
  let chain: Promise<unknown> = Promise.resolve();

  function flush() {
    clearTimeout(timer);
    clearTimeout(limit);
    limit = undefined;
    if (!pending) return chain;
    const { value } = pending;
    pending = null;
    chain = chain.then(() => save(value)).then(
      () => { if (!pending) onStatus('saved'); },
      () => { pending ??= { value }; onStatus('failed'); },
    );
    return chain;
  }
  function schedule(value: T) {
    pending = { value };
    onStatus('saving');
    clearTimeout(timer);
    timer = setTimeout(flush, delay);
    limit ??= setTimeout(flush, maxWait);
  }
  return { schedule, flush };
}
