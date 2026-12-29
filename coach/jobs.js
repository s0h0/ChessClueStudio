// A job owns its worker. No foreground search fallback.
export function job(type, payload, ms = 12000) {
  let worker, timeout, rejectJob;
  const promise = new Promise((resolve, reject) => {
    rejectJob = reject;
    worker = new Worker(new URL("./jobs.worker.js", import.meta.url), {
      type: "module",
    });
    worker.onerror = () => reject(Error("Berechnung nicht verfügbar"));
    worker.onmessage = ({ data }) =>
      data.error ? reject(Error(data.error)) : resolve(data.result);
    timeout = setTimeout(() => reject(Error("Zeitlimit erreicht")), ms);
    worker.postMessage({ type, payload });
  }).finally(() => {
    clearTimeout(timeout);
    worker?.terminate();
  });
  return { promise, cancel: () => rejectJob(Error("Abgebrochen")) };
}
