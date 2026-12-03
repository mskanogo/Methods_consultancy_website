
'use client'

import { createClient } from '@/app/lib/supabase/client'

export default function LogoutButton() {
  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    window.location.href = '/cms/login'
  }

  return (
    <button
      onClick={handleLogout}
      className="rounded-lg bg-gray-900 px-5 py-3 text-white hover:bg-gray-700"
    >
      Sign out
    </button>
  )
}
