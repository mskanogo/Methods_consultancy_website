
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/app/lib/supabase/client'

export default function NewEngagementPage() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [sector, setSector] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [published, setPublished] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const supabase = createClient()

    const { error } = await supabase.from('engagements').insert({
      title,
      description,
      sector: sector || null,
      image_url: imageUrl || null,
      is_published: published,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    window.location.href = '/cms/engagements'
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/cms/engagements" className="text-blue-700 hover:underline">
          ← Back to Engagements
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-gray-900">
          Add an engagement
        </h1>

        <p className="mt-2 text-gray-600">
          Add a project or case study undertaken by the consultancy.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6 rounded-xl border bg-white p-6">
          <div>
            <label htmlFor="title" className="mb-2 block font-medium text-gray-900">
              Engagement title
            </label>
            <input
              id="title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
              placeholder="Enter project title"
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
              placeholder="Describe the project..."
            />
          </div>

          <div>
            <label htmlFor="sector" className="mb-2 block font-medium text-gray-900">
              Sector
            </label>
            <input
              id="sector"
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
              placeholder="e.g. Education"
            />
          </div>

          <div>
            <label htmlFor="imageUrl" className="mb-2 block font-medium text-gray-900">
              Image URL (optional)
            </label>
            <input
              id="imageUrl"
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
              placeholder="https://example.com/image.jpg"
            />
          </div>

          <label className="flex items-center gap-3 text-gray-900">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="h-4 w-4"
            />
            Publish this engagement immediately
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
            {loading ? 'Saving...' : 'Save engagement'}
          </button>
        </form>
      </div>
    </main>
  )
}
