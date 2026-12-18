// 🔔 E2 Cortes: recebe o aviso que o PC manda (corte pronto / postado) e abre o app no corte certo quando toca.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { t: "E2 Cortes", b: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.t || "E2 Cortes", {
    body: d.b || "", icon: "icone.png", badge: "icone.png", tag: d.tag || undefined, data: { u: d.u || "./" },
  }));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const alvo = new URL((e.notification.data && e.notification.data.u) || "./", self.registration.scope).href;
  e.waitUntil((async () => {
    const abertos = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of abertos) {
      if (c.url.startsWith(self.registration.scope)) { await c.focus(); c.postMessage({ abrir: alvo }); return; }
    }
    await self.clients.openWindow(alvo);
  })());
});
