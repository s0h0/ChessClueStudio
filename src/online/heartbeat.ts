// One outstanding probe per ordered WebRTC channel. No room or player data.
export function heartbeat(
  send: () => void,
  passed: () => void,
  lost: () => void,
) {
  let timer: ReturnType<typeof setTimeout>;
  let pending = false;
  let stopped = false;
  function ping() {
    if (pending || stopped) return;
    clearTimeout(timer);
    pending = true;
    timer = setTimeout(() => {
      stop();
      lost();
    }, 8000);
    send();
  }
  function stop() {
    stopped = true;
    clearTimeout(timer);
  }
  function pong() {
    if (stopped || !pending) return;
    pending = false;
    clearTimeout(timer);
    timer = setTimeout(ping, 5000);
    passed();
  }
  return { ping, pong, stop };
}
