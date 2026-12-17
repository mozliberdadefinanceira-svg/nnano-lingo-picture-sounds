import { LEVELS } from "./content";
import { comingSoon } from "./level-bands";
import { whenMicrophoneIdle } from "./microphone";

const PREVIEW_LABEL = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/;
/** Offline study covers only open classes: bands still marked "Em breve" (C1, C2) are never downloaded. */
export const OFFLINE_LEVELS = LEVELS.filter((level) => !comingSoon(level.n));
export const OFFLINE_ROUTES = ["/", "/jogos", "/coisas", "/definicoes", "/aquecimento", "/dialogos", "/voz", ...OFFLINE_LEVELS.flatMap((level) => level.topics.map((topic) => `/licao/${topic.id}`))];

/** Normal fetch requests do not match Workbox's navigation rule: put their HTML explicitly. */
export async function saveOfflinePage(pages: Cache, path: string): Promise<boolean> {
  try {
    const response = await fetch(path, { credentials: "same-origin" });
    if (response.ok && !response.redirected && response.headers.get("content-type")?.includes("text/html")) { await pages.put(path, response); return true; }
  } catch { /* Keep the last successful page when reconnecting fails. */ }
  return false;
}

export function offlineRegistrationRefused(): boolean {
  if (!import.meta.env.PROD) return true;
  try { if (window.self !== window.top) return true; } catch { return true; }
  const h = window.location.hostname.toLowerCase();
  const label = h.split(".")[0] ?? "";
  if (/\.(lovable\.app|gpt-eng\.com|gptengineer\.run)$/.test(h) && (PREVIEW_LABEL.test(label) || /^project--.+-dev$/.test(label))) return true;
  if (/(^|\.)lovableproject(-dev)?\.com$/.test(h) || /(^|\.)beta\.lovable\.dev$/.test(h)) return true;
  return new URLSearchParams(window.location.search).has("sw") && new URLSearchParams(window.location.search).get("sw") === "off";
}

let updateReady = false;
let watching = false;
/** True once a newer worker controls this tab: the screen still runs the previous version until it reloads. */
export const offlineUpdateReady = () => updateReady;
/** Reload once into the new version; callers choose a moment that interrupts nothing (a page change, or the app in the background). */
export function applyOfflineUpdate(): boolean {
  if (!updateReady || typeof window === "undefined") return false;
  updateReady = false;
  window.location.reload();
  return true;
}
/**
 * An installed app is rarely closed: it resumes the same screen for days, so the browser never looks for a
 * new worker and the old lessons stay on screen. Ask for the update whenever the app returns to the
 * foreground or reconnects, and move to the new version as soon as the new worker is in control.
 */
function watchOfflineUpdates(registration: ServiceWorkerRegistration, controlledAtStart: boolean) {
  if (watching) return;
  watching = true;
  const check = () => { if (navigator.onLine) void registration.update().catch(() => undefined); };
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") check(); else applyOfflineUpdate(); });
  window.addEventListener("online", check);
  let controlled = controlledAtStart;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!controlled) { controlled = true; return; }
    updateReady = true;
    // The saved copy of this page belongs to the previous version: replace it before it can be served again.
    void caches.open(`workbox-runtime-${registration.scope}`).then(pages => saveOfflinePage(pages, location.pathname)).catch(() => undefined);
    if (document.visibilityState !== "visible") applyOfflineUpdate();
  });
}

/** Single place that registers the offline worker; never in dev, preview or iframes. */
export async function registerOffline() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  if (offlineRegistrationRefused()) {
    const regs = await navigator.serviceWorker.getRegistrations();
    await Promise.all(regs.filter((r) => [r.active, r.waiting, r.installing].some((worker) => worker && new URL(worker.scriptURL).pathname === "/sw.js")).map((r) => r.unregister()));
    return;
  }
  // Only a page that an older worker already controlled is running old code when a new worker takes over.
  const controlledAtStart = !!navigator.serviceWorker.controller;
  const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
  await navigator.serviceWorker.ready;
  watchOfflineUpdates(registration, controlledAtStart);
  // TanStack has no index.html: save actual HTML before the worker controls this tab.
  const pages = await caches.open(`workbox-runtime-${registration.scope}`);
  await saveOfflinePage(pages, location.pathname);
  return registration;
}

/** Called only after account activation; never cache a signed-out sales response as lesson HTML. */
export async function downloadOfflinePages(onProgress: (completed: number, total: number) => void, routes: string[] = OFFLINE_ROUTES): Promise<boolean> {
  const registration = await registerOffline();
  if (!registration?.active) return false;
  const pages = await caches.open(`workbox-runtime-${registration.scope}`);
  let completed = 0;
  for (const route of routes) {
    await whenMicrophoneIdle();
    if (!navigator.onLine) return false;
    if (await saveOfflinePage(pages, route)) completed++;
    onProgress(completed, routes.length);
  }
  return completed === routes.length;
}
