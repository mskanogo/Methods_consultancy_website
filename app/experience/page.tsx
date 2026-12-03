
import type { Metadata } from "next";
import PageHeader from "../components/PageHeader";
import CtaBand from "../components/CtaBand";
import { createClient } from "../lib/supabase/server";

export const metadata: Metadata = {
  title: "Experience | Methods Consultancy",
  description:
    "Selected enterprise architecture engagements. Client engagements are confidential and clients are named only with their written consent.",
};

export default async function ExperiencePage() {
  const supabase = await createClient();

  const { data: engagements, error } = await supabase
    .from("engagements")
    .select("title, description, sector")
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Could not load engagements.");
  }

  return (
    <main id="main">
      <PageHeader
        eyebrow="Experience"
        title="Work that holds up under scrutiny."
        summary="Client engagements are confidential, so we name clients only with their written consent."
      />

      <section className="bg-surface">
        <div className="mx-auto max-w-6xl px-8 py-24">
          {engagements && engagements.length > 0 ? (
            <ul className="grid gap-12 md:grid-cols-2">
              {engagements.map((engagement, index) => (
                <li
                  key={`${engagement.title}-${index}`}
                  className="border-t-2 border-ink pt-6"
                >
                  {engagement.sector && (
                    <p className="text-sm font-semibold text-accent">
                      {engagement.sector}
                    </p>
                  )}
                  <h2 className="mt-1 font-display text-2xl font-semibold text-ink">
                    {engagement.title}
                  </h2>
                  <p className="mt-6 whitespace-pre-line text-sm leading-relaxed text-muted">
                    {engagement.description}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">
              No published engagements are available yet.
            </p>
          )}
        </div>
      </section>

      <CtaBand />
    </main>
  );
}
