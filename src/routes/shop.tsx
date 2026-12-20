import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { shopResponse } from "../home.server";

export const Route = createFileRoute("/shop")({
  server: {
    handlers: {
      GET: () => shopResponse(),
      HEAD: () => shopResponse(true),
    },
  },
  component: OpenShop,
});

// React navigation from the admin shell needs the complete shop document.
function OpenShop() {
  useEffect(() => {
    window.location.reload();
  }, []);
  return <a href="/shop">Albastini Safari Edition</a>;
}
