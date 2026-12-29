/* Keep the public copy available in the background without an installation invitation. */
(() => {
  if (window.AppInstall) return;
  window.AppInstall = { workerReady: Promise.resolve(null), cacheReady: Promise.resolve(false) };
  window.addEventListener('beforeinstallprompt', event => event.preventDefault());
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;

  function check(registration) {
    if (!registration?.active) return Promise.resolve(false);
    return new Promise(resolve => {
      const channel = new MessageChannel();
      const timer = setTimeout(() => { channel.port1.close(); resolve(false); }, 5000);
      channel.port1.onmessage = event => { clearTimeout(timer); channel.port1.close(); resolve(event.data?.ready === true); };
      registration.active.postMessage({ type: 'PWA_STATUS' }, [channel.port2]);
    });
  }
  window.AppInstall.workerReady = navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).then(async registration => {
    await navigator.serviceWorker.ready;
    window.dispatchEvent(new CustomEvent('app-worker-ready', { detail: registration }));
    navigator.storage?.persist?.().catch(() => {});
    if (navigator.onLine) registration.update().catch(() => {});
    return registration;
  }).catch(() => null);
  window.AppInstall.cacheReady = window.AppInstall.workerReady.then(check).catch(() => false);
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    window.AppInstall.cacheReady = navigator.serviceWorker.getRegistration().then(check).catch(() => false);
  });
})();
