
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/app/lib/supabase/client'

export default function NewSectorPage() {
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [published, setPublished] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const supabase = createClient()

    const { error } = await supabase.from('sectors').insert({
      title,
      slug,
      description,
      is_published: published,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    window.location.href = '/cms/sectors'
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/cms/sectors" className="text-blue-700 hover:underline">
          ← Back to Sectors
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-gray-900">
          Add a sector
        </h1>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6 rounded-xl border bg-white p-6">
          <div>
            <label htmlFor="title" className="mb-2 block font-medium text-gray-900">
              Sector title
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
              placeholder="e.g. Education"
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
              placeholder="Describe this sector..."
            />
          </div>

          <label className="flex items-center gap-3 text-gray-900">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="h-4 w-4"
            />
            Publish this sector immediately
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
            {loading ? 'Saving...' : 'Save sector'}
          </button>
        </form>
      </div>
    </main>
  )
}
