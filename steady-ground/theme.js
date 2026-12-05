/* Apply the saved preference before CSS paints; Auto uses the OS setting. */
(() => {
  const root = document.documentElement;
  root.classList.remove('no-js');
  let preference = 'system';
  try { preference = localStorage.getItem('steady-ground-theme') || 'system'; } catch (_) {}
  if (['light', 'dark'].includes(preference)) root.dataset.theme = preference;
})();
