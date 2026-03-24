'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function CreateOrgForm() {
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    setLoading(true)

    const res = await fetch('/api/orgs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.trim() }),
    })

    if (res.ok) {
      setName('')
      router.refresh()
    }
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-3 bg-zinc-900/40 p-1 rounded-2xl border border-white/[0.04]">
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Enter organization name..."
        className="flex-1 px-4 py-2.5 bg-transparent text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
      />
      <button
        type="submit"
        disabled={loading || !name.trim()}
        className="px-6 py-2.5 bg-white text-zinc-900 hover:bg-zinc-200 rounded-xl text-sm font-semibold disabled:opacity-40 transition-all duration-200 shadow-sm"
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/></svg>
            Creating...
          </span>
        ) : 'Create Organization'}
      </button>
    </form>
  )
}
