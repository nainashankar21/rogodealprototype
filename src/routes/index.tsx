import { createFileRoute } from "@tanstack/react-router";
import { Toaster } from "sonner";
import { DealRoom } from "@/components/rogo/DealRoom";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Rogo — First-Run Deal Room & Comps Accelerator" },
      { name: "description", content: "Citation-backed trading comps, VDR credit audits and deal-team sharing for bankers and investors." },
      { property: "og:title", content: "Rogo — First-Run Deal Room & Comps Accelerator" },
      { property: "og:description", content: "Citation-backed trading comps, VDR credit audits and deal-team sharing for bankers and investors." },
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
