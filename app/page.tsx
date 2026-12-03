
import Link from "next/link";
import Hero from "./components/Hero";
import ServiceCard from "./components/ServiceCard";
import SectionHeading from "./components/SectionHeading";
import CtaBand from "./components/CtaBand";
import { createClient } from "./lib/supabase/server";

const standards = ["TOGAF 10", "BCBS 239", "ISO 20022", "CPMI-PFMI"];

export default async function Home() {
  const supabase = await createClient();

  const [
    { data: services, error: servicesError },
    { data: sectors, error: sectorsError },
    { data: engagement, error: engagementError },
    { data: locationSetting },
  ] = await Promise.all([
    supabase
      .from("services")
      .select("slug, title, description, deliverables")
      .eq("is_published", true)
      .order("created_at", { ascending: true }),

    supabase
      .from("sectors")
      .select("slug, title, description")
      .eq("is_published", true)
      .order("created_at", { ascending: true }),

    supabase
      .from("engagements")
      .select("title, description, sector")
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),

    supabase
      .from("site_settings")
      .select("setting_value")
      .eq("setting_key", "office_location")
      .maybeSingle(),
  ]);

  if (servicesError || sectorsError || engagementError) {
    throw new Error("Could not load homepage content.");
  }

  const location =
    typeof locationSetting?.setting_value === "string"
      ? locationSetting.setting_value
      : "Nairobi, Kenya";

  const formattedServices = (services || []).map((service) => ({
    slug: service.slug,
    title: service.title,
    summary: service.description,
    intro: service.description,
    deliverables: Array.isArray(service.deliverables)
      ? service.deliverables.filter(
          (item): item is string => typeof item === "string"
        )
      : [],
  }));

  return (
    <main id="main">
      <Hero />

      {/* Standards */}
      <section className="border-b border-line bg-surface px-8 py-8">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-4 text-center">
          <p className="text-sm text-muted">
            We work to these standards, and to national data-protection and
            cybersecurity frameworks.
          </p>
          <ul className="flex flex-wrap justify-center gap-3">
            {standards.map((standard) => (
              <li
                key={standard}
                className="rounded-full border border-line bg-alt px-4 py-1.5 text-sm font-semibold text-ink"
              >
                {standard}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Intro */}
      <section className="bg-surface">
        <div className="mx-auto grid max-w-6xl gap-10 px-8 py-24 md:grid-cols-[1fr_2fr]">
          <p className="max-w-xs text-sm leading-relaxed text-muted">
            An independent firm in {location}, working with financial
            institutions, regulators, and public-sector organisations across
            Africa since 2009.
          </p>
          <div>
            <h2 className="font-display text-4xl font-semibold leading-tight text-ink md:text-5xl">
              We turn enterprise architecture from a document into a working
              institution.
            </h2>
            <p className="mt-6 max-w-2xl leading-relaxed text-muted">
              We design the governance bodies, write the frameworks and
              policies, run the baseline discovery, produce the artefacts, and
              review vendor solutions for conformance. Clients are left with a
              functioning, standards-aligned architecture practice.
            </p>
            <Link href="/about" className="btn-secondary mt-8">
              About the firm <span aria-hidden="true" className="ml-2">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="bg-surface pb-24">
        <div className="mx-auto max-w-6xl px-8">
          <SectionHeading
            eyebrow="Services"
            title="Ten services, one working discipline"
          />
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {formattedServices.map((service, i) => (
              <ServiceCard key={service.slug} service={service} index={i} />
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link href="/services" className="btn-primary">
              View all services
            </Link>
          </div>
        </div>
      </section>

      {/* Sectors */}
      <section className="bg-alt">
        <div className="mx-auto max-w-6xl px-8 py-24">
          <SectionHeading eyebrow="Sectors" title="Who we work with" />
          <ul className="mt-12 grid gap-6 md:grid-cols-3">
            {(sectors || []).map((sector, i) => (
              <li
                key={sector.slug}
                className="rounded-2xl border border-line bg-surface p-8 shadow-sm"
              >
                <span
                  aria-hidden="true"
                  className="mb-5 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-tint text-sm font-bold text-accent"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display text-2xl font-semibold text-ink">
                  {sector.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {sector.description}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-12 text-center">
            <Link href="/sectors" className="btn-primary">
              View sectors
            </Link>
          </div>
        </div>
      </section>

      {/* Featured engagement */}
      {engagement && (
        <section className="bg-surface">
          <div className="mx-auto max-w-6xl px-8 py-24">
            <SectionHeading eyebrow="Experience" title="Featured engagement" />
            <div className="mt-12 rounded-3xl border border-line bg-surface p-8 shadow-lg md:p-12">
              {engagement.sector && (
                <span className="pill">{engagement.sector}</span>
              )}
              <h3 className="mt-4 font-display text-3xl font-semibold text-ink">
                {engagement.title}
              </h3>
              <p className="mt-6 max-w-3xl leading-relaxed text-muted whitespace-pre-line">
                {engagement.description}
              </p>
              <Link href="/experience" className="btn-secondary mt-10">
                See our experience <span aria-hidden="true" className="ml-2">→</span>
              </Link>
            </div>
          </div>
        </section>
      )}

      <CtaBand />
    </main>
  );
}
