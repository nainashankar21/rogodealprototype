import { createFileRoute } from "@tanstack/react-router";
import { Toaster } from "sonner";
import { DealRoom } from "@/components/rogo/DealRoom";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Rogo — Independent Deal Room Prototype" },
      {
        name: "description",
        content:
          "An independent, candidate-created institutional finance workflow prototype using synthetic illustrative data. Not affiliated with or endorsed by Rogo; not for investment, legal, or client decisions.",
      },
      { property: "og:title", content: "Rogo — Independent Deal Room Prototype" },
      {
        property: "og:description",
        content:
          "An independent, candidate-created institutional finance workflow prototype using synthetic illustrative data. Not affiliated with or endorsed by Rogo; not for investment, legal, or client decisions.",
      },
      { property: "og:site_name", content: "Rogo Deal Room Prototype" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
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
