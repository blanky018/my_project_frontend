// registerSW.js
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then(
      registration => {
        // Registration successful
      },
      err => {
        // Registration failed
      }
    );
  });
}




