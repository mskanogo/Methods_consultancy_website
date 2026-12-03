
'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/app/lib/supabase/client'

export default function EditStatisticPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const [label, setLabel] = useState('')
  const [value, setValue] = useState('')
  const [sortOrder, setSortOrder] = useState('0')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadStatistic() {
      const supabase = createClient()

      const { data, error } = await supabase
        .from('site_statistics')
        .select('*')
        .eq('id', id)
        .single()

      if (error) {
        setError(error.message)
      } else {
        setLabel(data.label)
        setValue(data.value)
        setSortOrder(String(data.sort_order))
      }

      setLoading(false)
    }

    loadStatistic()
  }, [id])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    setError('')

    const supabase = createClient()

    const { error } = await supabase
      .from('site_statistics')
      .update({
        label,
        value,
        sort_order: Number(sortOrder),
      })
      .eq('id', id)

    if (error) {
      setError(error.message)
      setSaving(false)
      return
    }

    router.push('/cms/statistics')
    router.refresh()
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      'Are you sure you want to delete this statistic?'
    )

    if (!confirmed) return

    setDeleting(true)
    setError('')

    const supabase = createClient()

    const { error } = await supabase
      .from('site_statistics')
      .delete()
      .eq('id', id)

    if (error) {
      setError(error.message)
      setDeleting(false)
      return
    }

    router.push('/cms/statistics')
    router.refresh()
  }

  if (loading) {
    return <p className="p-8 text-gray-900">Loading statistic...</p>
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/cms/statistics" className="text-blue-700 hover:underline">
          ← Back to Statistics
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-gray-900">
          Edit Statistic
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
            disabled={saving || deleting}
            className="rounded-lg bg-gray-900 px-6 py-3 font-semibold text-white hover:bg-gray-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Update Statistic'}
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={saving || deleting}
            className="ml-3 rounded-lg bg-red-600 px-6 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            {deleting ? 'Deleting...' : 'Delete Statistic'}
          </button>
        </form>
      </div>
    </main>
  )
}
