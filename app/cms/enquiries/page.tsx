
import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/app/lib/supabase/server";

const allowedStatuses = ["new", "in_progress", "resolved"] as const;

type EnquiryStatus = (typeof allowedStatuses)[number];

async function requireManager() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/cms/login");
  }

  const { data: role } = await supabase
    .from("user_roles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!role || !["admin", "editor"].includes(role.role)) {
    redirect("/cms");
  }

  return supabase;
}

async function updateEnquiryStatus(formData: FormData) {
  "use server";

  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "");

  if (!id || !allowedStatuses.includes(status as EnquiryStatus)) {
    return;
  }

  const supabase = await requireManager();

  const { error } = await supabase
    .from("contact_enquiries")
    .update({ status })
    .eq("id", id);

  if (error) {
    throw new Error("Could not update the enquiry status.");
  }

  revalidatePath("/cms/enquiries");
}

async function deleteEnquiry(formData: FormData) {
  "use server";

  const id = String(formData.get("id") || "");

  if (!id) return;

  const supabase = await requireManager();

  const { error } = await supabase
    .from("contact_enquiries")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error("Could not delete the enquiry.");
  }

  revalidatePath("/cms/enquiries");
}

export default async function EnquiriesManager() {
  const supabase = await requireManager();

  const { data: enquiries, error } = await supabase
    .from("contact_enquiries")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-6xl">
        <Link href="/cms" className="text-blue-700 hover:underline">
          ← Back to Dashboard
        </Link>

        <div className="mt-6">
          <h1 className="text-3xl font-bold text-gray-900">
            Enquiries
          </h1>
          <p className="mt-2 text-gray-600">
            View and manage messages submitted through your website.
          </p>
        </div>

        {error ? (
          <p className="mt-8 text-red-600">
            Could not load enquiries: {error.message}
          </p>
        ) : enquiries?.length ? (
          <div className="mt-8 space-y-5">
            {enquiries.map((enquiry) => (
              <article
                key={enquiry.id}
                className="rounded-xl border bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">
                      {enquiry.name}
                    </h2>
                    <p className="mt-1 text-sm text-gray-600">
                      {enquiry.organisation}
                      {enquiry.role ? ` · ${enquiry.role}` : ""}
                    </p>
                    <p className="mt-1 text-sm text-blue-700">
                      {enquiry.email}
                    </p>
                  </div>

                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                    {enquiry.status.replace("_", " ")}
                  </span>
                </div>

                <div className="mt-5 border-t pt-4">
                  <p className="text-sm font-semibold text-gray-700">
                    Topic
                  </p>
                  <p className="mt-1 text-gray-900">
                    {enquiry.topic.replace("-", " ")}
                  </p>

                  <p className="mt-4 text-sm font-semibold text-gray-700">
                    Message
                  </p>
                  <p className="mt-2 whitespace-pre-wrap leading-relaxed text-gray-800">
                    {enquiry.message}
                  </p>

                  <p className="mt-4 text-xs text-gray-500">
                    Submitted: {new Date(enquiry.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t pt-4">
                  <form
                    action={updateEnquiryStatus}
                    className="flex flex-wrap items-center gap-3"
                  >
                    <input
                      type="hidden"
                      name="id"
                      value={enquiry.id}
                    />

                    <label
                      htmlFor={`status-${enquiry.id}`}
                      className="text-sm font-medium text-gray-700"
                    >
                      Update status
                    </label>

                    <select
                      id={`status-${enquiry.id}`}
                      name="status"
                      defaultValue={enquiry.status}
                      className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
                    >
                      <option value="new">New</option>
                      <option value="in_progress">In progress</option>
                      <option value="resolved">Resolved</option>
                    </select>

                    <button
                      type="submit"
                      className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
                    >
                      Save status
                    </button>
                  </form>

                  <form action={deleteEnquiry}>
                    <input
                      type="hidden"
                      name="id"
                      value={enquiry.id}
                    />
                    <button
                      type="submit"
                      className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </form>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-xl border bg-white p-8 text-center">
            <p className="text-gray-600">
              No enquiries have been submitted yet.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
