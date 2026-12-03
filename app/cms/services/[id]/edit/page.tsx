
'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/app/lib/supabase/client'

export default function EditServicePage() {
  const params = useParams()
  const id = params.id as string

  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [deliverables, setDeliverables] = useState('')
  const [published, setPublished] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadService() {
      const supabase = createClient()

      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('id', id)
        .single()

      if (error) {
        setError(error.message)
      } else {
        setTitle(data.title)
        setSlug(data.slug)
        setDescription(data.description)
        setDeliverables(
          Array.isArray(data.deliverables)
            ? data.deliverables.join('\n')
            : ''
        )
        setPublished(data.is_published)
      }

      setLoading(false)
    }

    loadService()
  }, [id])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    setError('')

    const supabase = createClient()

    const { error } = await supabase
      .from('services')
      .update({
        title,
        slug,
        description,
        deliverables: deliverables
          .split('\n')
          .map((item) => item.trim())
          .filter(Boolean),
        is_published: published,
      })
      .eq('id', id)

    if (error) {
      setError(error.message)
      setSaving(false)
      return
    }

    window.location.href = '/cms/services'
  }

  if (loading) {
    return <p className="p-8 text-gray-900">Loading service...</p>
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/cms/services" className="text-blue-700 hover:underline">
          ← Back to Services
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-gray-900">
          Edit service
        </h1>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6 rounded-xl border bg-white p-6">
          <div>
            <label htmlFor="title" className="mb-2 block font-medium text-gray-900">
              Service title
            </label>
            <input
              id="title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
            />
          </div>

          <div>
            <label htmlFor="slug" className="mb-2 block font-medium text-gray-900">
              URL slug
            </label>
            <input
              id="slug"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
            />
          </div>

          <div>
            <label htmlFor="description" className="mb-2 block font-medium text-gray-900">
              Description
            </label>
            <textarea
              id="description"
              required
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
            />
          </div>

          <div>
            <label htmlFor="deliverables" className="mb-2 block font-medium text-gray-900">
              Deliverables
            </label>
            <textarea
              id="deliverables"
              rows={5}
              value={deliverables}
              onChange={(e) => setDeliverables(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
            />
            <p className="mt-1 text-sm text-gray-500">
              Enter one deliverable per line.
            </p>
          </div>

          <label className="flex items-center gap-3 text-gray-900">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="h-4 w-4"
            />
            Publish this service
          </label>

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
            {saving ? 'Saving...' : 'Update service'}
          </button>
	  <button
           type="button"
          onClick={async () => {
            const confirmed = window.confirm(
              'Are you sure you want to delete this service?')

          if (!confirmed) return

          const supabase = createClient()

          const { error } = await supabase
           .from('services')
           .delete()
           .eq('id', id)

          if (error) {
          setError(error.message)
          return
          }

          window.location.href = '/cms/services'
        }}
        className="ml-3 rounded-lg bg-red-600 px-6 py-3 font-semibold text-white hover:bg-red-700"
>
       Delete service
       </button>
        </form>
      </div>
    </main>
  )
}
