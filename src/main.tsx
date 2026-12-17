import { legacyPath } from "./lib/urls";
import { applyAppearance, readAppearance } from "./lib/appearance";
import { installHaptics } from "./lib/haptics";
import { prepareOffline } from "./lib/offline";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { getRouter } from "./router";
import "./styles.css";

const old = location.hash.startsWith("#/") ? legacyPath(location.hash) : null;
const alias =
  location.pathname === "/start.html" || location.pathname === "/index.html"
    ? "/"
    : location.pathname.replace(/\.html$/, "");
if (old || alias !== location.pathname) {
  history.replaceState(history.state, "", old ?? alias + location.search + location.hash);
}
applyAppearance(readAppearance());
const router = getRouter();
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
document
  .querySelectorAll(
    'head title, head meta[name="description"],head meta[name="robots"],head link[rel="canonical"],head meta[property="og:title"],head meta[property="og:description"],head meta[property="og:url"],head meta[property="og:image"],head script[data-topic]',
  )
  .forEach((node) => node.remove());
createRoot(document.getElementById("root")!).render(<RouterProvider router={router} />);

void prepareOffline();
installHaptics();

// On iOS, WebKit can reserve edge gestures even when overscroll is disabled.
// Restrict cancellation to a single touch in the outer gutter.
if (
  /iP(ad|hone|od)/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
) {
  document.addEventListener(
    "touchstart",
    (event) => {
      if (!event.cancelable || event.touches.length !== 1 || window.visualViewport?.scale !== 1)
        return;
      const touch = event.touches[0]!;
      if (touch.clientX > 14 && touch.clientX < window.innerWidth - 14) return;
      if (
        event.target instanceof Element &&
        event.target.closest(
          "a,button,input,textarea,select,summary,label,[contenteditable],[role=button]",
        )
      )
        return;
      event.preventDefault();
    },
    { passive: false },
  );
}
