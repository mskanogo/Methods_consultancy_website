
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/app/lib/supabase/client'

export default function NewFAQPage() {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [category, setCategory] = useState('')
  const [sortOrder, setSortOrder] = useState('0')
  const [published, setPublished] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const supabase = createClient()

    const { error } = await supabase.from('faqs').insert({
      question,
      answer,
      category: category || null,
      sort_order: Number(sortOrder),
      is_published: published,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    window.location.href = '/cms/faqs'
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/cms/faqs" className="text-blue-700 hover:underline">
          ← Back to FAQs
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-gray-900">
          Add an FAQ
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
              placeholder="Enter the question"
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
              placeholder="Write the answer..."
            />
          </div>

          <div>
            <label htmlFor="category" className="mb-2 block font-medium text-gray-900">
              Category (optional)
            </label>
            <input
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
              placeholder="e.g. Services"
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
            <p className="mt-1 text-sm text-gray-500">
              Lower numbers appear first.
            </p>
          </div>

          <label className="flex items-center gap-3 text-gray-900">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="h-4 w-4"
            />
            Publish this FAQ immediately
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
            {loading ? 'Saving...' : 'Save FAQ'}
          </button>
        </form>
      </div>
    </main>
  )
}
