// Count foreground time only. Repeated visibility events cannot extend the budget.
export function foregroundDeadline(expire: () => void, budget = 90000) {
  let remaining = budget;
  let started: number | undefined;
  let timer: ReturnType<typeof setTimeout>;
  function sync() {
    if (document.hidden) {
      if (started === undefined) return;
      clearTimeout(timer);
      remaining = Math.max(0, remaining - (performance.now() - started));
      started = undefined;
    } else if (started === undefined) {
      started = performance.now();
      timer = setTimeout(expire, remaining);
    }
  }
  document.addEventListener("visibilitychange", sync);
  sync();
  return () => {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", sync);
  };
}

// Preserve existing UDP endpoints and credentials. Only the built-in PeerJS
// config passes here, never a deployment's custom ICE response.
export function withTcp(servers: RTCIceServer[]) {
  return servers.map((server) => {
    const urls = [server.urls].flat();
    const tcp = urls
      .filter((url) => url.startsWith("turn:") && !url.includes("?"))
      .map((url) => url + "?transport=tcp");
    return tcp.length ? { ...server, urls: [...urls, ...tcp] } : server;
  });
}

// One short-lived lobby notice. A successful newer attempt supersedes
// delayed failures from older offers without retaining guest identifiers.
export function lobbyNotice(show: (failed: boolean) => void) {
  let next = 0,
    latest = 0;
  let timer: ReturnType<typeof setTimeout>;
  return {
    offer() {
      const id = ++next;
      return (failed: boolean) => {
        if (id < latest) return;
        latest = id;
        clearTimeout(timer);
        show(failed);
        if (failed) timer = setTimeout(() => show(false), 20000);
      };
    },
    stop() {
      clearTimeout(timer);
      latest = ++next;
    },
  };
}
