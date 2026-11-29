const button = document.querySelector<HTMLButtonElement>("#reopen");
const status = document.querySelector<HTMLElement>("#reopen-status");
button.onclick = async () => {
  button.disabled = true;
  try {
    const root = new URL("./", location.href);
    if ("serviceWorker" in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.filter(item => item.scope === root.href).map(item => item.unregister()));
    }
    if ("caches" in window) {
      const prefix = "scenebento-" + root.pathname + "-";
      await Promise.all((await caches.keys()).filter(key => key.startsWith(prefix)).map(key => caches.delete(key)));
    }
    // Fetch the entry document directly rather than through the previous root navigation cache.
    location.replace(new URL("index.html?reopen=" + Date.now(), root));
  } catch {
    status.textContent = "恢复失败。请检查网络后重试。";
    button.disabled = false;
  }
};
