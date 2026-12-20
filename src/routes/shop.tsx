import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";

const shopUrl = "/#cards";

// Keep existing bookmarks and links to the deck working on the new homepage.
function openDeck() {
  return new Response(null, {
    status: 307,
    headers: { Location: shopUrl, "Cache-Control": "no-store" },
  });
}

export const Route = createFileRoute("/shop")({
  server: { handlers: { GET: openDeck, HEAD: openDeck } },
  component: OpenShop,
});

// Internal navigation from the admin shell also needs a document load.
function OpenShop() {
  useEffect(() => {
    window.location.replace(shopUrl);
  }, []);
  return <a href={shopUrl}>Albastini Safari Edition</a>;
}
