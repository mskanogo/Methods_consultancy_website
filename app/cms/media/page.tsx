
'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/app/lib/supabase/client'

type MediaFile = {
  name: string
  id: string | null
  created_at: string | null
}

export default function MediaPage() {
  const [files, setFiles] = useState<MediaFile[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')
  const [authorized, setAuthorized] = useState(false)

  const supabase = createClient()

  async function loadFiles() {
    const { data, error } = await supabase.storage
      .from('media')
      .list('', {
        limit: 100,
        sortBy: { column: 'created_at', order: 'desc' },
      })

    if (error) {
      setMessage(error.message)
    } else {
      setFiles((data || []) as MediaFile[])
    }

    setLoading(false)
  }

  useEffect(() => {
    async function checkAccess() {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        window.location.href = '/cms/login'
        return
      }

      const { data: profile } = await supabase
        .from('user_roles')
        .select('role')
        .eq('id', user.id)
        .single()

      if (!profile || !['admin', 'editor'].includes(profile.role)) {
        setMessage('Access denied.')
        setLoading(false)
        return
      }

      setAuthorized(true)
      await loadFiles()
    }

    checkAccess()
  }, [])

  async function uploadFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    setUploading(true)
    setMessage('')

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-')
    const filePath = `${Date.now()}-${safeName}`

    const { error } = await supabase.storage
      .from('media')
      .upload(filePath, file, {
        contentType: file.type,
        upsert: false,
      })

    if (error) {
      setMessage(`Upload failed: ${error.message}`)
    } else {
      setMessage('File uploaded successfully.')
      await loadFiles()
    }

    setUploading(false)
    event.target.value = ''
  }

  async function deleteFile(fileName: string) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${fileName}?`
    )

    if (!confirmed) return

    const { error } = await supabase.storage
      .from('media')
      .remove([fileName])

    if (error) {
      setMessage(error.message)
    } else {
      setMessage('File deleted successfully.')
      await loadFiles()
    }
  }

  async function copyUrl(fileName: string) {
    const { data } = supabase.storage
      .from('media')
      .getPublicUrl(fileName)

    await navigator.clipboard.writeText(data.publicUrl)
    setMessage('Public URL copied.')
  }

  if (loading) {
    return (
      <main className="min-h-screen !bg-gray-50 p-8 !text-gray-900">
        Loading media...
      </main>
    )
  }

  if (!authorized) {
    return (
      <main className="min-h-screen !bg-gray-50 p-8 !text-gray-900">
        {message || 'Access denied.'}
      </main>
    )
  }

  return (
    <main
      id="main"
      className="min-h-screen !bg-gray-50 p-8 !text-gray-900"
    >
      <div className="mx-auto max-w-6xl">

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="!text-3xl !font-bold !text-gray-900">
              Media Management
            </h1>

            <p className="mt-2 !text-gray-600">
              Upload and manage website images and files.
            </p>
          </div>

          <a
            href="/cms"
            className="rounded-lg border border-gray-300 !bg-white px-4 py-2 !text-sm !font-medium !text-gray-900 hover:!bg-gray-100"
          >
            Back to Dashboard
          </a>
        </div>

        <section className="mt-8 rounded-xl border border-gray-200 !bg-white p-6 shadow-sm">
          <h2 className="!text-lg !font-semibold !text-gray-900">
            Upload media
          </h2>

          <p className="mt-2 !text-sm !text-gray-600">
            Select an image to upload to your media library.
          </p>

          <div className="mt-5 rounded-lg border-2 border-dashed border-gray-300 !bg-gray-50 p-6">
            <label className="block !text-sm !font-medium !text-gray-800">
              Choose an image

              <input
                type="file"
                accept="image/*"
                onChange={uploadFile}
                disabled={uploading}
                className="mt-3 block w-full cursor-pointer rounded-lg border border-gray-300 !bg-white p-3 !text-sm !text-gray-900 file:mr-4 file:rounded-md file:border-0 file:!bg-blue-600 file:px-4 file:py-2 file:!text-white hover:file:!bg-blue-700 disabled:cursor-not-allowed"
              />
            </label>

            {uploading && (
              <p className="mt-4 !text-sm !font-medium !text-blue-700">
                Uploading...
              </p>
            )}
          </div>
        </section>

        {message && (
          <p className="mt-4 rounded-lg border border-blue-200 !bg-blue-50 p-4 !text-sm !text-blue-900">
            {message}
          </p>
        )}

        <section className="mt-8">
          <h2 className="!text-xl !font-semibold !text-gray-900">
            Uploaded files ({files.length})
          </h2>

          {files.length === 0 ? (
            <div className="mt-5 rounded-xl border border-gray-200 !bg-white p-8">
              <p className="!text-gray-600">
                No files have been uploaded yet.
              </p>
            </div>
          ) : (
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {files.map((file) => {
                const { data } = supabase.storage
                  .from('media')
                  .getPublicUrl(file.name)

                return (
                  <div
                    key={file.id || file.name}
                    className="overflow-hidden rounded-xl border border-gray-200 !bg-white shadow-sm"
                  >
                    <img
                      src={data.publicUrl}
                      alt={file.name}
                      className="h-48 w-full !bg-gray-100 object-cover"
                    />

                    <div className="p-4">
                      <p className="truncate !text-sm !font-medium !text-gray-900">
                        {file.name}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          onClick={() => copyUrl(file.name)}
                          className="rounded-lg !bg-blue-600 px-3 py-2 !text-sm !font-medium !text-white hover:!bg-blue-700"
                        >
                          Copy URL
                        </button>

                        <button
                          onClick={() => deleteFile(file.name)}
                          className="rounded-lg !bg-red-600 px-3 py-2 !text-sm !font-medium !text-white hover:!bg-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

      </div>
    </main>
  )
}
