
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/app/lib/supabase/client'

export default function NewStatisticPage() {
  const supabase = createClient()
  const router = useRouter()

  const [label, setLabel] = useState('')
  const [value, setValue] = useState('')
  const [sortOrder, setSortOrder] = useState('0')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    setError('')

    const { error } = await supabase.from('site_statistics').insert({
      label,
      value,
      sort_order: Number(sortOrder),
    })

    if (error) {
      setError(error.message)
      setSaving(false)
      return
    }

    router.push('/cms/statistics')
    router.refresh()
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/cms/statistics" className="text-blue-700 hover:underline">
          ← Back to Statistics
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-gray-900">
          Add Statistic
        </h1>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-6 rounded-xl border bg-white p-6"
        >
          <div>
            <label htmlFor="label" className="mb-2 block font-medium text-gray-900">
              Label
            </label>
            <input
              id="label"
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. Years of Experience"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
            />
          </div>

          <div>
            <label htmlFor="value" className="mb-2 block font-medium text-gray-900">
              Value
            </label>
            <input
              id="value"
              required
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="e.g. 15+"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
            />
          </div>

          <div>
            <label htmlFor="sortOrder" className="mb-2 block font-medium text-gray-900">
              Display Order
            </label>
            <input
              id="sortOrder"
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-gray-900 px-6 py-3 font-semibold text-white hover:bg-gray-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Statistic'}
          </button>
        </form>
      </div>
    </main>
  )
}
