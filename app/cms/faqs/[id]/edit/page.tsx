
'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/app/lib/supabase/client'

export default function EditFAQPage() {
  const params = useParams()
  const id = params.id as string

  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [category, setCategory] = useState('')
  const [sortOrder, setSortOrder] = useState('0')
  const [published, setPublished] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadFAQ() {
      const supabase = createClient()

      const { data, error } = await supabase
        .from('faqs')
        .select('*')
        .eq('id', id)
        .single()

      if (error) {
        setError(error.message)
      } else {
        setQuestion(data.question)
        setAnswer(data.answer)
        setCategory(data.category || '')
        setSortOrder(String(data.sort_order ?? 0))
        setPublished(data.is_published)
      }

      setLoading(false)
    }

    loadFAQ()
  }, [id])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    setError('')

    const supabase = createClient()

    const { error } = await supabase
      .from('faqs')
      .update({
        question,
        answer,
        category: category || null,
        sort_order: Number(sortOrder),
        is_published: published,
      })
      .eq('id', id)

    if (error) {
      setError(error.message)
      setSaving(false)
      return
    }

    window.location.href = '/cms/faqs'
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      'Are you sure you want to delete this FAQ?'
    )

    if (!confirmed) return

    const supabase = createClient()

    const { error } = await supabase
      .from('faqs')
      .delete()
      .eq('id', id)

    if (error) {
      setError(error.message)
      return
    }

    window.location.href = '/cms/faqs'
  }

  if (loading) {
    return <p className="p-8 text-gray-900">Loading FAQ...</p>
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/cms/faqs" className="text-blue-700 hover:underline">
          ← Back to FAQs
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-gray-900">
          Edit FAQ
        </h1>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6 rounded-xl border bg-white p-6">
          <div>
            <label htmlFor="question" className="mb-2 block font-medium text-gray-900">
              Question
            </label>
            <input
              id="question"
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
            />
          </div>

          <div>
            <label htmlFor="answer" className="mb-2 block font-medium text-gray-900">
              Answer
            </label>
            <textarea
              id="answer"
              required
              rows={6}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
            />
          </div>

          <div>
            <label htmlFor="category" className="mb-2 block font-medium text-gray-900">
              Category
            </label>
            <input
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
            />
          </div>

          <div>
            <label htmlFor="sortOrder" className="mb-2 block font-medium text-gray-900">
              Display order
            </label>
            <input
              id="sortOrder"
              type="number"
              min="0"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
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
            Publish this FAQ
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
              {saving ? 'Saving...' : 'Update FAQ'}
            </button>

            <button
              type="button"
              onClick={handleDelete}
              className="rounded-lg bg-red-600 px-6 py-3 font-semibold text-white hover:bg-red-700"
            >
              Delete FAQ
            </button>
          </div>
        </form>
      </div>
    </main>
  )
}
