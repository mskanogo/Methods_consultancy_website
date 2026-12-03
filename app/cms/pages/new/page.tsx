
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/app/lib/supabase/client'

export default function NewPage() {
  const supabase = createClient()
  const router = useRouter()

  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [content, setContent] = useState('')
  const [published, setPublished] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    setError('')

    const { error } = await supabase.from('site_pages').insert({
      title,
      slug: slug.toLowerCase().trim().replace(/\s+/g, '-'),
      description,
      content,
      published,
    })

    if (error) {
      setError(error.message)
      setSaving(false)
      return
    }

    router.push('/cms/pages')
    router.refresh()
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/cms/pages" className="text-blue-700 hover:underline">
          ← Back to Pages
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-gray-900">
          Add Page
        </h1>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-6 rounded-xl border bg-white p-6"
        >
          <div>
            <label htmlFor="title" className="mb-2 block font-medium text-gray-900">
              Page Title
            </label>
            <input
              id="title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. About Us"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
            />
          </div>

          <div>
            <label htmlFor="slug" className="mb-2 block font-medium text-gray-900">
              URL Slug
            </label>
            <input
              id="slug"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="e.g. about-us"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
            />
            <p className="mt-1 text-sm text-gray-500">
              This will be used in the page URL.
            </p>
          </div>

          <div>
            <label htmlFor="description" className="mb-2 block font-medium text-gray-900">
              Description
            </label>
            <textarea
              id="description"
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A short description of this page"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
            />
          </div>

          <div>
            <label htmlFor="content" className="mb-2 block font-medium text-gray-900">
              Page Content
            </label>
            <textarea
              id="content"
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write the page content here..."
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
            Publish this page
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
            {saving ? 'Saving...' : 'Save Page'}
          </button>
        </form>
      </div>
    </main>
  )
}
