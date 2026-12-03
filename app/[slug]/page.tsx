
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageHeader from "../components/PageHeader";
import CtaBand from "../components/CtaBand";
import { createClient } from "../lib/supabase/server";

type Props = {
  params: Promise<{ slug: string }>;
};

async function getPage(slug: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("site_pages")
    .select("title, slug, description, content")
    .eq("slug", slug)
    .eq("published", true)
    .single();

  if (error || !data) return null;

  return data;
}

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPage(slug);

  if (!page) return {};

  return {
    title: `${page.title} | Methods Consultancy`,
    description: page.description || undefined,
  };
}

export default async function CmsPublicPage({ params }: Props) {
  const { slug } = await params;
  const page = await getPage(slug);

  if (!page) notFound();

  return (
    <main id="main">
      <PageHeader
        eyebrow="Methods Consultancy"
        title={page.title}
        summary={page.description || ""}
      />

      <section className="bg-surface">
        <div className="mx-auto max-w-6xl px-8 py-16 md:py-24">
          <div className="max-w-3xl whitespace-pre-wrap text-lg leading-relaxed text-muted">
            {page.content}
          </div>
        </div>
      </section>

      <CtaBand heading="Talk to us about working together" />
    </main>
  );
}
