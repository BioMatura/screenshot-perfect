import { installHaptics } from "./lib/haptics";
import { prepareOffline } from "./lib/offline";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { getRouter } from "./router";
import "./styles.css";

if (location.pathname === "/start.html") {
  history.replaceState(history.state, "", "/" + location.hash);
}
const router = getRouter();
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
document.querySelector("title")?.remove();
createRoot(document.getElementById("root")!).render(<RouterProvider router={router} />);

void prepareOffline();
installHaptics();
