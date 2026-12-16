import { createBrowserHistory, createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { browserHref } from "./lib/urls";

export const getRouter = () =>
  createRouter({
    routeTree,
    history: createBrowserHistory({
      createHref: browserHref,
      parseLocation: () => {
        const { pathname, search, hash } = location;
        const local =
          (pathname === "/lekcja" || pathname === "/cwiczenia") && hash.startsWith("#?");
        const query = local ? hash.slice(1) : search;
        const anchor = local ? "" : hash;
        return {
          pathname,
          search: query,
          hash: anchor,
          href: pathname + query + anchor,
          // A native fragment navigation can create an entry without router state.
          state: window.history.state ?? { __TSR_index: 0 },
        };
      },
    }),
    scrollRestoration: true,
  });
