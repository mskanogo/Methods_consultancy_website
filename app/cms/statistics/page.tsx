
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/app/lib/supabase/server'

export default async function StatisticsPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/cms/login')

  const { data: role } = await supabase
    .from('user_roles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!role || !['admin', 'editor'].includes(role.role)) {
    redirect('/cms')
  }

  const { data: statistics, error } = await supabase
    .from('site_statistics')
    .select('*')
    .order('sort_order', { ascending: true })

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-6xl">
        <Link href="/cms" className="text-blue-700 hover:underline">
          ← Back to Dashboard
        </Link>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Statistics
            </h1>
            <p className="mt-2 text-gray-600">
              Manage the statistics displayed on your website.
            </p>
          </div>

          <Link
            href="/cms/statistics/new"
            className="rounded-lg bg-gray-900 px-5 py-3 text-white hover:bg-gray-700"
          >
            Add statistic
          </Link>
        </div>

        {error ? (
          <p className="mt-8 text-red-600">
            Could not load statistics: {error.message}
          </p>
        ) : statistics?.length ? (
          <div className="mt-8 space-y-4">
            {statistics.map((statistic) => (
              <div
                key={statistic.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-white p-6 shadow-sm"
              >
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    {statistic.label}
                  </h2>
                  <p className="mt-1 text-sm text-gray-600">
                    Value: {statistic.value}
                  </p>
                  <p className="mt-2 text-sm text-gray-500">
                    Display order: {statistic.sort_order}
                  </p>
                </div>

                <Link
                  href={`/cms/statistics/${statistic.id}/edit`}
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
              No statistics have been added to the CMS yet.
            </p>
          </div>
        )}
      </div>
    </main>
  )
}
