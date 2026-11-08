import type { MetadataRoute } from "next";

// Lets Parley be added to a Home Screen. iPhone and iPad only allow alerts from a Home Screen app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Parley",
    short_name: "Parley",
    description: "Messages, calls and updates, in one calm place.",
    start_url: "/chats",
    scope: "/",
    display: "standalone",
    background_color: "#f5f1e8",
    theme_color: "#f5f1e8",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      // Full-bleed, with the mark inside the safe circle, so Android can shape it into any mask.
      { src: "/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
