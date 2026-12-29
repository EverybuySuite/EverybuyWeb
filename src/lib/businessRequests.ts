/** Aborts operational reads and writes when this tab changes business or session. */
let controller = new AbortController();
export function businessRequestSignal() {
  return controller.signal;
}
export function cancelBusinessRequests() {
  controller.abort();
  controller = new AbortController();
}
