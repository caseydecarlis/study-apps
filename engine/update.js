// Installed app only: finds new versions, loads them, and never touches saved progress.
const Updater = (() => {
  if (!('serviceWorker' in navigator)) return null;
  const SAFE = ['', '#today', '#lessons', '#cards', '#game', '#practice', '#about', '#weak', '#drill'];
  let reg = null, ready = false, had = !!navigator.serviceWorker.controller, last = 0;
  const reload = () => location.reload();
  const idle = () => SAFE.includes(location.hash) && !document.body.classList.contains('play');
  const bar = document.createElement('div'); bar.id = 'upd'; bar.hidden = true;
  bar.innerHTML = '<span>A new version is ready. Your progress is saved.</span><button>Update now</button>';
  bar.querySelector('button').addEventListener('click', reload); document.body.append(bar);
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!had) { had = true; return; } // first install, nothing to update
    if (ready) return; ready = true;
    if (idle()) reload(); else bar.hidden = false;
  });
  addEventListener('hashchange', () => { if (ready && idle()) reload(); });
  const check = async force => { if (!reg || (!force && Date.now() - last < 6e4)) return; last = Date.now(); await reg.update(); };
  const start = navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { reg = r; return check(true); }).catch(() => { });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check().catch(() => { }); });
  addEventListener('online', () => check().catch(() => { }));
  return {
    // Resolves to 'new', 'same' or 'offline'.
    async now() {
      if (ready) { reload(); return 'new'; }
      await start; if (!reg) return 'offline';
      try { await check(true); } catch { return 'offline'; }
      return reg.installing || reg.waiting || ready ? 'new' : navigator.onLine ? 'same' : 'offline';
    }
  };
})();
