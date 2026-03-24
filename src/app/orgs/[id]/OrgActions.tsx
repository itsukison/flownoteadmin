'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Props {
  org: {
    id: string
    name: string
    normalized_token_limit_per_user: number
    max_users: number | null
    is_active: boolean
  }
  activeCode: { id: string; code: string } | null
}

export function OrgActions({ org, activeCode }: Props) {
  const router = useRouter()
  const [name, setName] = useState(org.name)
  const [tokenLimit, setTokenLimit] = useState(org.normalized_token_limit_per_user)
  const [maxUsers, setMaxUsers] = useState(org.max_users ?? '')
  const [isActive, setIsActive] = useState(org.is_active)
  const [saving, setSaving] = useState(false)
  const [codeLoading, setCodeLoading] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const saveOrg = async () => {
    setSaving(true)
    await fetch(`/api/orgs/${org.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        normalized_token_limit_per_user: tokenLimit,
        max_users: maxUsers === '' ? null : Number(maxUsers),
        is_active: isActive,
      }),
    })
    setSaving(false)
    router.refresh()
  }

  const generateNewCode = async () => {
    setCodeLoading(true)
    await fetch(`/api/orgs/${org.id}/code`, { method: 'POST' })
    setCodeLoading(false)
    router.refresh()
  }

  const deactivateCode = async () => {
    setCodeLoading(true)
    await fetch(`/api/orgs/${org.id}/code`, { method: 'DELETE' })
    setCodeLoading(false)
    router.refresh()
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Org Settings */}
      <div className="lg:col-span-12 rounded-2xl border border-white/[0.04] bg-zinc-900/20 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">Configure Organization</h2>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer group">
              <input 
                type="checkbox" 
                checked={isActive} 
                onChange={e => setIsActive(e.target.checked)}
                className="w-4 h-4 rounded border-white/10 bg-zinc-950 text-white focus:ring-0 focus:ring-offset-0" 
              />
              <span className="text-sm font-medium text-zinc-400 group-hover:text-zinc-200 transition-colors">Active Status</span>
            </label>
            <button 
              onClick={saveOrg} 
              disabled={saving}
              className="px-4 py-1.5 bg-white text-zinc-900 hover:bg-zinc-200 rounded-lg text-xs font-bold disabled:opacity-40 transition-all shadow-sm"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="text-xs font-medium text-zinc-500 block mb-2">Organization Name</label>
            <input 
              value={name} 
              onChange={e => setName(e.target.value)}
              className="w-full px-4 py-2.5 bg-zinc-950 border border-white/[0.04] rounded-xl text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-white/10 transition-colors" 
              placeholder="e.g. Acme Corp"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-zinc-500 block mb-2">Monthly Token Limit (per user)</label>
            <input 
              type="number" 
              value={tokenLimit} 
              onChange={e => setTokenLimit(Number(e.target.value))}
              className="w-full px-4 py-2.5 bg-zinc-950 border border-white/[0.04] rounded-xl text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-white/10 transition-colors font-mono" 
            />
          </div>

          <div>
            <label className="text-xs font-medium text-zinc-500 block mb-2">Max User Seats</label>
            <input 
              type="number" 
              value={maxUsers} 
              onChange={e => setMaxUsers(e.target.value === '' ? '' : e.target.value)}
              placeholder="Unlimited"
              className="w-full px-4 py-2.5 bg-zinc-950 border border-white/[0.04] rounded-xl text-sm text-zinc-100 placeholder:text-zinc-700 focus:outline-none focus:border-white/10 transition-colors font-mono" 
            />
          </div>
        </div>
      </div>

      {/* Activation Code Management */}
      <div className="lg:col-span-12 rounded-2xl border border-white/[0.04] bg-zinc-900/20 p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex-1">
            <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-2">Activation Code</h2>
            <p className="text-sm text-zinc-500">Provide this code to the organization for member onboarding.</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            {activeCode ? (
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="px-8 py-3 bg-zinc-950 border border-white/[0.04] rounded-2xl shadow-inner group">
                  <span className="text-3xl font-mono font-bold tracking-[0.2em] text-white selection:bg-white selection:text-zinc-900">
                    {activeCode.code}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={deactivateCode} 
                    disabled={codeLoading}
                    className="px-4 py-2 bg-zinc-800 text-zinc-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl text-xs font-bold disabled:opacity-40 transition-all border border-transparent hover:border-red-500/20"
                  >
                    Deactivate
                  </button>
                  <button 
                    onClick={generateNewCode} 
                    disabled={codeLoading}
                    className="px-4 py-2 bg-zinc-800 text-white hover:bg-zinc-700 rounded-xl text-xs font-bold disabled:opacity-40 transition-all"
                  >
                    Regenerate
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <div className="px-8 py-3 bg-zinc-800/10 border border-dashed border-white/10 rounded-2xl">
                  <span className="text-sm font-medium text-zinc-600 uppercase tracking-widest">No Active Code</span>
                </div>
                <button 
                  onClick={generateNewCode} 
                  disabled={codeLoading}
                  className="px-6 py-2.5 bg-white text-zinc-900 hover:bg-zinc-200 rounded-xl text-xs font-bold disabled:opacity-40 transition-all shadow-sm"
                >
                  {codeLoading ? 'Generating...' : 'Generate New Code'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="lg:col-span-12 rounded-2xl border border-red-500/10 bg-red-500/[0.02] p-6 mt-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex-1">
            <h2 className="text-sm font-semibold text-red-400 uppercase tracking-wider mb-2">Danger Zone</h2>
            <p className="text-sm text-red-500/60">Deleting this organization is irreversible. All member associations will be lost.</p>
          </div>

          <div className="flex items-center gap-3">
            {confirmDelete ? (
              <div className="flex items-center gap-3 animate-in fade-in slide-in-from-right-2 duration-300">
                <span className="text-sm font-semibold text-red-400">Are you absolutely sure?</span>
                <button
                  onClick={async () => {
                    setDeleting(true)
                    await fetch(`/api/orgs/${org.id}`, { method: 'DELETE' })
                    router.push('/orgs')
                  }}
                  disabled={deleting}
                  className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold disabled:opacity-40 transition-all shadow-lg shadow-red-500/20"
                >
                  {deleting ? 'Deleting...' : 'Confirm Delete'}
                </button>
                <button
                  onClick={() => setConfirmDelete(false)}
                  className="px-4 py-2 bg-zinc-800 text-zinc-400 hover:text-white rounded-xl text-xs font-bold transition-all"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmDelete(true)}
                className="px-4 py-2 border border-red-500/20 text-red-400 hover:bg-red-500/10 rounded-xl text-xs font-bold transition-all"
              >
                Delete Organization
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
