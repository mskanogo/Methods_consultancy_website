
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/app/lib/supabase/server'
import LogoutButton from './LogoutButton'

const sections = [
  'Pages',
  'Services',
  'Sectors',
  'Engagements',
  'FAQs',
  'Statistics',
  'Settings',
  'Media',
  'Enquiries',
]

export default async function CMSDashboard() {
  const supabase = await createClient()

  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    redirect('/cms/login')
  }

  const { data: profile, error: roleError } = await supabase
    .from('user_roles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (roleError || !profile || !['admin', 'editor'].includes(profile.role)) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Access denied</h1>
          <p className="mt-2 text-gray-600">
            You do not have permission to access the CMS.
          </p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Methods Consultancy CMS
            </h1>
            <p className="mt-2 text-gray-600">
              Welcome, {user.email}
            </p>
          </div>

          <LogoutButton />
        </header>

        <section className="mt-10">
          <h2 className="text-xl font-semibold">Dashboard</h2>
          <p className="mt-2 text-gray-600">
            Manage your website content from here.
          </p>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {sections.map((item) => (
              <Link
                key={item}
                href={`/cms/${item.toLowerCase()}`}
                className="rounded-xl border bg-white p-6 shadow-sm transition hover:shadow-md hover:border-gray-400"
              >
                <h3 className="text-lg font-semibold">{item}</h3>
                <p className="mt-2 text-sm text-gray-500">
                  Manage your {item.toLowerCase()} content.
                </p>
                <p className="mt-4 text-sm font-medium text-blue-600">
                  Manage {item} →
                </p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}
