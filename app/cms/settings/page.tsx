
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/app/lib/supabase/server'

export default async function SettingsPage() {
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

  const { data: settings, error } = await supabase
    .from('site_settings')
    .select('*')
    .order('setting_key', { ascending: true })

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-6xl">
        <Link href="/cms" className="text-blue-700 hover:underline">
          ← Back to Dashboard
        </Link>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Settings
            </h1>
            <p className="mt-2 text-gray-600">
              Manage your website settings and configuration.
            </p>
          </div>

          <Link
            href="/cms/settings/new"
            className="rounded-lg bg-gray-900 px-5 py-3 text-white hover:bg-gray-700"
          >
            Add setting
          </Link>
        </div>

        {error ? (
          <p className="mt-8 text-red-600">
            Could not load settings: {error.message}
          </p>
        ) : settings?.length ? (
          <div className="mt-8 space-y-4">
            {settings.map((setting) => (
              <div
                key={setting.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-white p-6 shadow-sm"
              >
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    {setting.setting_key}
                  </h2>

                  <pre className="mt-2 whitespace-pre-wrap text-sm text-gray-600">
                    {JSON.stringify(setting.setting_value, null, 2)}
                  </pre>
                </div>

                <Link
                  href={`/cms/settings/${setting.id}/edit`}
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
              No settings have been added to the CMS yet.
            </p>
          </div>
        )}
      </div>
    </main>
  )
}
