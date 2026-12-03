
import type { Metadata } from "next";
import PageHeader from "../components/PageHeader";
import ServiceCard from "../components/ServiceCard";
import CtaBand from "../components/CtaBand";
import { createClient } from "../lib/supabase/server";

export const metadata: Metadata = {
  title: "Services | Methods Consultancy",
  description:
    "Ten enterprise architecture and technology governance services for central banks, regulators, financial institutions, and the public sector.",
};

export default async function ServicesPage() {
  const supabase = await createClient();

  const { data: services, error } = await supabase
    .from("services")
    .select("slug, title, description, deliverables")
    .eq("is_published", true)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error("Could not load services.");
  }

  const formattedServices = (services || []).map((service) => ({
    slug: service.slug,
    title: service.title,
    summary: service.description,
    intro: service.description,
    deliverables: Array.isArray(service.deliverables)
      ? service.deliverables
      : [],
  }));

  return (
    <main id="main">
      <PageHeader
        eyebrow="Services"
        title="Enterprise architecture that actually governs."
        summary="From the first framework to a working architecture practice: ten services that take an organisation from strategy papers to decisions that stick."
      />

      <section className="bg-surface py-24">
        <div className="mx-auto max-w-6xl px-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {formattedServices.map((service, i) => (
              <ServiceCard key={service.slug} service={service} index={i} />
            ))}
          </div>
        </div>
      </section>

      <CtaBand heading="Not sure which service fits?" label="Talk to us" />
    </main>
  );
}
