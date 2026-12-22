import { reportError } from "@/lib/errors";

// Runs before the app starts, so errors while it starts are seen too.
window.addEventListener("error", (e) => reportError(e.error ?? e.message));
window.addEventListener("unhandledrejection", (e) => reportError(e.reason));
