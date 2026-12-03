
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/app/lib/supabase/server'

export default async function ServicesManager() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/cms/login')
  }

  const { data: role } = await supabase
    .from('user_roles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!role || !['admin', 'editor'].includes(role.role)) {
    redirect('/cms')
  }

  const { data: services, error } = await supabase
    .from('services')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-6xl">
        <Link href="/cms" className="text-blue-700 hover:underline">
          ← Back to Dashboard
        </Link>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Services
            </h1>
            <p className="mt-2 text-gray-600">
              Manage the services displayed on your website.
            </p>
          </div>

          <Link
            href="/cms/services/new"
            className="rounded-lg bg-gray-900 px-5 py-3 text-white hover:bg-gray-700"
          >
            Add service
          </Link>
        </div>

        {error ? (
          <p className="mt-8 text-red-600">
            Could not load services: {error.message}
          </p>
        ) : services?.length ? (
          <div className="mt-8 space-y-4">
            {services.map((service) => (
              <div
                key={service.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-white p-6 shadow-sm"
              >
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    {service.title}
                  </h2>
                  <p className="mt-1 text-sm text-gray-600">
                    {service.slug}
                  </p>
                  <span className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-medium ${
                    service.is_published
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-700'
                  }`}>
                    {service.is_published ? 'Published' : 'Draft'}
                  </span>
                </div>

                <Link
                  href={`/cms/services/${service.id}/edit`}
                  className="rounded-lg border px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-50"
                >
                  Edit
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-xl border bg-white p-8 text-center">
            <p className="text-gray-600">
              No services have been added to the CMS yet.
            </p>
          </div>
        )}
      </div>
    </main>
  )
}
