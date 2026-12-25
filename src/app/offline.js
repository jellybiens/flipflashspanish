// Working offline, and installing the app (needs https or localhost).

// Offline / installable app support (needs https or localhost).
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
