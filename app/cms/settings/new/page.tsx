
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/app/lib/supabase/client'

export default function NewSettingPage() {
  const supabase = createClient()
  const router = useRouter()

  const [settingKey, setSettingKey] = useState('')
  const [settingValue, setSettingValue] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    setError('')

    let parsedValue

    try {
      parsedValue = JSON.parse(settingValue)
    } catch {
      setError('Enter a valid JSON value, such as "hello", 123, or {"enabled": true}.')
      setSaving(false)
      return
    }

    const { error } = await supabase.from('site_settings').insert({
      setting_key: settingKey,
      setting_value: parsedValue,
    })

    if (error) {
      setError(error.message)
      setSaving(false)
      return
    }

    router.push('/cms/settings')
    router.refresh()
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/cms/settings" className="text-blue-700 hover:underline">
          ← Back to Settings
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-gray-900">
          Add Site Setting
        </h1>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-6 rounded-xl border bg-white p-6"
        >
          <div>
            <label htmlFor="settingKey" className="mb-2 block font-medium text-gray-900">
              Setting Key
            </label>
            <input
              id="settingKey"
              required
              value={settingKey}
              onChange={(e) => setSettingKey(e.target.value)}
              placeholder="e.g. contact_email"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
            />
          </div>

          <div>
            <label htmlFor="settingValue" className="mb-2 block font-medium text-gray-900">
              Setting Value (JSON)
            </label>
            <textarea
              id="settingValue"
              required
              value={settingValue}
              onChange={(e) => setSettingValue(e.target.value)}
              rows={6}
              placeholder={'"info@example.com"'}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
            />
            <p className="mt-1 text-sm text-gray-500">
              Enter text in quotation marks, a number, true/false, or a JSON object.
            </p>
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
            {saving ? 'Saving...' : 'Save Setting'}
          </button>
        </form>
      </div>
    </main>
  )
}
