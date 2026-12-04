import { createFileRoute } from "@tanstack/react-router";
import { Toaster } from "sonner";
import { DealRoom } from "@/components/rogo/DealRoom";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Rogo — Illustrative Deal Room Prototype" },
      { name: "description", content: "A simulated institutional finance workflow prototype using illustrative data. Not for investment, legal, or client decisions." },
      { property: "og:title", content: "Rogo — First-Run Deal Room & Comps Accelerator" },
      { property: "og:description", content: "A simulated institutional finance workflow prototype using illustrative data. Not for investment, legal, or client decisions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      <DealRoom />
      <Toaster position="bottom-right" toastOptions={{ className: "font-sans" }} />
    </>
  );
}
