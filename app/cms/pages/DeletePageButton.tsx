
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/app/lib/supabase/client'

export default function DeletePageButton({ id }: { id: string }) {
  const supabase = createClient()
  const router = useRouter()
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    const confirmed = window.confirm(
      'Are you sure you want to delete this page?'
    )

    if (!confirmed) return

    setDeleting(true)

    const { error } = await supabase
      .from('site_pages')
      .delete()
      .eq('id', id)

    if (error) {
      alert(error.message)
      setDeleting(false)
      return
    }

    router.refresh()
  }

  return (
    <button
      onClick={handleDelete}
      disabled={deleting}
      className="text-red-600 hover:underline disabled:opacity-50"
    >
      {deleting ? 'Deleting...' : 'Delete'}
    </button>
  )
}
