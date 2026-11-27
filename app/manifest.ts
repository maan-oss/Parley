import type { MetadataRoute } from "next";

// Lets Parley be added to a Home Screen. iPhone and iPad only allow alerts from a Home Screen app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    // Its identity once installed: kept the same so an installed Parley is never taken for a new app.
    id: "/chats",
    name: "Parley",
    short_name: "Parley",
    description: "Messages, calls and updates, in one calm place.",
    start_url: "/chats",
    scope: "/",
    display: "standalone",
    categories: ["social", "communication"],
    background_color: "#f5f1e8",
    theme_color: "#f5f1e8",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      // Full-bleed, with the mark inside the safe circle, so Android can shape it into any mask.
      { src: "/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    // On a phone with Parley added to the Home Screen, Parley is in the share list: a chat exported from WhatsApp (or a
    // contacts file) shared to it opens Imported chats and comes straight in, with no file to find and pick. The service
    // worker takes the files (public/sw-core.js, /share-target) and Imported chats reads them (imports.tsx).
    share_target: {
      action: "/share-target",
      method: "POST",
      enctype: "multipart/form-data",
      params: {
        title: "title",
        text: "text",
        files: [{ name: "files", accept: ["text/plain", ".txt", "application/zip", ".zip", "application/json", ".json", "text/vcard", "text/x-vcard", ".vcf"] }],
      },
    },
  };
}
