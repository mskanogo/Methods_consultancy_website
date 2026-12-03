
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/app/lib/supabase/client'

export default function NewServicePage() {
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [deliverables, setDeliverables] = useState('')
  const [published, setPublished] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const supabase = createClient()

    const { error } = await supabase.from('services').insert({
      title,
      slug,
      description,
      deliverables: deliverables
        .split('\n')
        .map((item) => item.trim())
        .filter(Boolean),
      is_published: published,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    window.location.href = '/cms/services'
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/cms/services" className="text-blue-700 hover:underline">
          ← Back to Services
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-gray-900">
          Add a service
        </h1>

        <p className="mt-2 text-gray-600">
          Add a new service to the website.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6 rounded-xl border bg-white p-6">
          <div>
            <label htmlFor="title" className="mb-2 block font-medium text-gray-900">
              Service title
            </label>
            <input
              id="title"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value)
                setSlug(
                  e.target.value
                    .toLowerCase()
                    .trim()
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/^-|-$/g, '')
                )
              }}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
              placeholder="e.g. Research and Evaluation"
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
              placeholder="Describe this service..."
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
              placeholder={'Enter one deliverable per line'}
            />
            <p className="mt-1 text-sm text-gray-500">
              Enter each deliverable on a separate line.
            </p>
          </div>

          <label className="flex items-center gap-3 text-gray-900">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="h-4 w-4"
            />
            Publish this service immediately
          </label>

          {error && (
            <p className="text-sm text-red-600" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-gray-900 px-6 py-3 font-semibold text-white hover:bg-gray-700 disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save service'}
          </button>
        </form>
      </div>
    </main>
  )
}
