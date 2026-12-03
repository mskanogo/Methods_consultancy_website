
import type { Metadata } from "next";
import PageHeader from "../components/PageHeader";
import ContactForm from "../components/ContactForm";
import { createClient } from "../lib/supabase/server";

export const metadata: Metadata = {
  title: "Contact | Methods Consultancy",
  description:
    "Send an enquiry to Methods Consultancy or book a discovery call.",
};

export default async function ContactPage() {
  const supabase = await createClient();

  const { data: bookingSetting } = await supabase
    .from("site_settings")
    .select("setting_value")
    .eq("setting_key", "booking_url")
    .maybeSingle();

  const storedUrl = bookingSetting?.setting_value;

  const bookingUrl =
    typeof storedUrl === "string" && /^https?:\/\//i.test(storedUrl)
      ? storedUrl
      : null;

  return (
    <main id="main">
      <PageHeader
        eyebrow="Contact"
        title="Start a conversation."
        summary="Send the team a message and tell us how we can help."
      />

      <section className="bg-surface">
        <div
          className={`mx-auto grid max-w-6xl gap-16 px-8 py-24 ${
            bookingUrl ? "md:grid-cols-2" : "max-w-3xl"
          }`}
        >
          {bookingUrl && (
            <div>
              <h2 className="font-display text-3xl font-semibold text-ink">
                Book a discovery call
              </h2>

              <p className="mt-4 leading-relaxed text-muted">
                A 30-minute conversation with the team.
              </p>

              <a
                href={bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-block bg-brand-red-dark px-6 py-3 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                Book a call
              </a>
            </div>
          )}

          <div>
            <h2 className="font-display text-3xl font-semibold text-ink">
              Send a message
            </h2>

            <div className="mt-8">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
