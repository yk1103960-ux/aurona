import { createFileRoute } from "@tanstack/react-router";
import { AdminShell } from "@/components/admin/AdminShell";

export const Route = createFileRoute("/aurona-console-9f2x7k")({
  head: () => ({
    meta: [
      { title: "Admin Login — Aurona" },
      { name: "description", content: "Confidential Aurona administration console." },
      { property: "og:title", content: "Admin Login — Aurona" },
      { property: "og:description", content: "Confidential Aurona administration console." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminShell,
});
