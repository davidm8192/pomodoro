// Runs the heartbeat off the page, because browsers slow page timers down to
// once a minute in hidden tabs.
setInterval(() => postMessage(null), 250);

export {};
