
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "../../components/PageHeader";
import ServiceCard from "../../components/ServiceCard";
import CtaBand from "../../components/CtaBand";
import { createClient } from "../../lib/supabase/server";

type Props = {
  params: Promise<{ slug: string }>;
};

async function getService(slug: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("services")
    .select("slug, title, description, deliverables")
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  if (error || !data) return null;

  return {
    slug: data.slug,
    title: data.title,
    summary: data.description,
    intro: data.description,
    deliverables: Array.isArray(data.deliverables)
      ? data.deliverables.filter(
          (item): item is string => typeof item === "string"
        )
      : [],
  };
}

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = await getService(slug);

  if (!service) return {};

  return {
    title: `${service.title} | Methods Consultancy`,
    description: service.summary,
  };
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const service = await getService(slug);

  if (!service) notFound();

  const supabase = await createClient();

  const { data: relatedData } = await supabase
    .from("services")
    .select("slug, title, description, deliverables")
    .eq("is_published", true)
    .neq("slug", slug)
    .order("created_at", { ascending: true })
    .limit(3);

  const related = (relatedData || []).map((item) => ({
    slug: item.slug,
    title: item.title,
    summary: item.description,
    intro: item.description,
    deliverables: Array.isArray(item.deliverables)
      ? item.deliverables.filter(
          (value): value is string => typeof value === "string"
        )
      : [],
  }));

  return (
    <main id="main">
      <PageHeader
        eyebrow="Service"
        title={service.title}
        summary={service.summary}
      />

      <section className="bg-surface">
        <div className="mx-auto grid max-w-6xl gap-10 px-8 py-24 md:grid-cols-[1fr_2fr]">
          <h2 className="font-display text-4xl font-semibold text-ink">
            What it is
          </h2>
          <div>
            <p className="text-lg leading-relaxed text-muted">
              {service.intro}
            </p>
            <Link
              href={`/assistant?topic=${service.slug}`}
              className="mt-8 inline-block font-semibold text-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Ask our assistant about this service
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-alt">
        <div className="mx-auto max-w-6xl px-8 py-24">
          <h2 className="font-display text-4xl font-semibold text-ink">
            What we deliver
          </h2>
          <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {service.deliverables.map((item) => (
              <li
                key={item}
                className="border border-line bg-surface p-6"
              >
                <div aria-hidden="true" className="mb-5 space-y-2">
                  <div className="h-1.5 w-1/3 bg-brand-red" />
                  <div className="h-1 w-full bg-alt" />
                  <div className="h-1 w-5/6 bg-alt" />
                  <div className="h-1 w-2/3 bg-alt" />
                </div>
                <p className="font-display text-lg font-semibold text-ink">
                  {item}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-surface">
        <div className="mx-auto grid max-w-6xl gap-10 px-8 py-24 md:grid-cols-[1fr_2fr]">
          <h2 className="font-display text-4xl font-semibold text-ink">
            How we work
          </h2>
          <p className="leading-relaxed text-muted">
            Method summary to be supplied. Where relevant, this section will
            be anchored to the TOGAF ADM.
            <span className="mt-4 block text-sm italic">
              Working copy, pending confirmation.
            </span>
          </p>
        </div>
      </section>

      <section className="bg-surface pb-24">
        <div className="mx-auto max-w-6xl px-8">
          <h2 className="font-display text-4xl font-semibold text-ink">
            Related services
          </h2>
          <div className="mt-12 grid grid-cols-1 gap-px border border-line bg-line sm:grid-cols-3">
            {related.map((item) => (
              <ServiceCard key={item.slug} service={item} />
            ))}
          </div>
        </div>
      </section>

      <CtaBand heading={`Talk to us about ${service.title.toLowerCase()}`} />
    </main>
  );
}
