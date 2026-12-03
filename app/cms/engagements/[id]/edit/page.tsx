
'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/app/lib/supabase/client'

export default function EditEngagementPage() {
  const params = useParams()
  const id = params.id as string

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [sector, setSector] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [published, setPublished] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadEngagement() {
      const supabase = createClient()

      const { data, error } = await supabase
        .from('engagements')
        .select('*')
        .eq('id', id)
        .single()

      if (error) {
        setError(error.message)
      } else {
        setTitle(data.title)
        setDescription(data.description)
        setSector(data.sector || '')
        setImageUrl(data.image_url || '')
        setPublished(data.is_published)
      }

      setLoading(false)
    }

    loadEngagement()
  }, [id])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    setError('')

    const supabase = createClient()

    const { error } = await supabase
      .from('engagements')
      .update({
        title,
        description,
        sector: sector || null,
        image_url: imageUrl || null,
        is_published: published,
      })
      .eq('id', id)

    if (error) {
      setError(error.message)
      setSaving(false)
      return
    }

    window.location.href = '/cms/engagements'
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      'Are you sure you want to delete this engagement?'
    )

    if (!confirmed) return

    const supabase = createClient()

    const { error } = await supabase
      .from('engagements')
      .delete()
      .eq('id', id)

    if (error) {
      setError(error.message)
      return
    }

    window.location.href = '/cms/engagements'
  }

  if (loading) {
    return <p className="p-8 text-gray-900">Loading engagement...</p>
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/cms/engagements" className="text-blue-700 hover:underline">
          ← Back to Engagements
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-gray-900">
          Edit engagement
        </h1>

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
            <label htmlFor="sector" className="mb-2 block font-medium text-gray-900">
              Sector
            </label>
            <input
              id="sector"
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
            />
          </div>

          <div>
            <label htmlFor="imageUrl" className="mb-2 block font-medium text-gray-900">
              Image URL
            </label>
            <input
              id="imageUrl"
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
            />
          </div>

          <label className="flex items-center gap-3 text-gray-900">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="h-4 w-4"
            />
            Publish this engagement
          </label>

          {error && (
            <p className="text-sm text-red-600" role="alert">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-gray-900 px-6 py-3 font-semibold text-white hover:bg-gray-700 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Update engagement'}
            </button>

            <button
              type="button"
              onClick={handleDelete}
              className="rounded-lg bg-red-600 px-6 py-3 font-semibold text-white hover:bg-red-700"
            >
              Delete engagement
            </button>
          </div>
        </form>
      </div>
    </main>
  )
}
