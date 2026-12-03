
'use client'

import { useEffect, useMemo, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/app/lib/supabase/client'

export default function EditSettingPage() {
  const supabase = useMemo(() => createClient(), [])
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const [settingKey, setSettingKey] = useState('')
  const [settingValue, setSettingValue] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadSetting() {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .eq('id', id)
        .single()

      if (error) {
        setError(error.message)
      } else {
        setSettingKey(data.setting_key)
        setSettingValue(JSON.stringify(data.setting_value, null, 2))
      }

      setLoading(false)
    }

    loadSetting()
  }, [id, supabase])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    setError('')

    let parsedValue

    try {
      parsedValue = JSON.parse(settingValue)
    } catch {
      setError('Please enter a valid JSON value.')
      setSaving(false)
      return
    }

    const { error } = await supabase
      .from('site_settings')
      .update({
        setting_key: settingKey,
        setting_value: parsedValue,
      })
      .eq('id', id)

    if (error) {
      setError(error.message)
      setSaving(false)
      return
    }

    router.push('/cms/settings')
    router.refresh()
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      'Are you sure you want to delete this setting?'
    )

    if (!confirmed) return

    setDeleting(true)
    setError('')

    const { error } = await supabase
      .from('site_settings')
      .delete()
      .eq('id', id)

    if (error) {
      setError(error.message)
      setDeleting(false)
      return
    }

    router.push('/cms/settings')
    router.refresh()
  }

  if (loading) {
    return <p className="p-8 text-gray-900">Loading setting...</p>
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/cms/settings" className="text-blue-700 hover:underline">
          ← Back to Settings
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-gray-900">
          Edit Site Setting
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
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
            />
          </div>

          <div>
            <label htmlFor="settingValue" className="mb-2 block font-medium text-gray-900">
              Setting Value (JSON)
            </label>
            <textarea
              id="settingValue"
              value={settingValue}
              onChange={(e) => setSettingValue(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
              rows={6}
              required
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
            {saving ? 'Saving...' : 'Update Setting'}
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={saving || deleting}
            className="ml-3 rounded-lg bg-red-600 px-6 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            {deleting ? 'Deleting...' : 'Delete Setting'}
          </button>
        </form>
      </div>
    </main>
  )
}
