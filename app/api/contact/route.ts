
import { NextResponse } from "next/server";
import { validateContact } from "../../lib/contact";
import { createClient } from "../../lib/supabase/server";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const input = (
    typeof body === "object" && body !== null ? body : {}
  ) as Record<string, unknown>;

  // Ignore automated submissions caught by the honeypot.
  if (typeof input.website === "string" && input.website.trim() !== "") {
    return NextResponse.json({ ok: true, stored: false });
  }

  const { values, errors } = validateContact(input);

  if (!values) {
    return NextResponse.json({ ok: false, errors }, { status: 400 });
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from("contact_enquiries")
    .insert({
      name: values.name,
      organisation: values.organisation,
      role: values.role || null,
      email: values.email,
      topic: values.topic,
      message: values.message,
    });

  if (error) {
    console.error("Could not save contact enquiry:", error.message);

    return NextResponse.json(
      { ok: false, message: "Could not save your enquiry." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, stored: true });
}
