import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { homeResponse } from "../home.server";

// The DOM and its animation timeline belong to the homepage module. Serve one
// complete document for / and leave the shop and admin shell to TanStack.
export const Route = createFileRoute("/")({
  server: {
    handlers: {
      GET: () => homeResponse(),
      HEAD: () => homeResponse(true),
    },
  },
  component: OpenHome,
});

// An internal router link (for example from the admin) needs a document
// navigation to leave the React shell. Keep its query and section anchor.
function OpenHome() {
  useEffect(() => {
    window.location.reload();
  }, []);
  return <a href="/">Albastini</a>;
}
