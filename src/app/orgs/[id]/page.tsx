import { supabase } from '@/lib/supabase'
import { formatTokens, normalizedToJPY } from '@/lib/constants'
import { OrgActions } from './OrgActions'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export const dynamic = 'force-dynamic'

async function getOrgDetails(id: string) {
  const now = new Date()
  const yearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

  const { data: org } = await supabase
    .from('organizations')
    .select('*')
    .eq('id', id)
    .single()

  if (!org) return null

  const { data: activeCode } = await supabase
    .from('activation_codes')
    .select('*')
    .eq('org_id', id)
    .eq('is_active', true)
    .limit(1)
    .single()

  // Get members with their usage
  const { data: members } = await supabase
    .from('org_members')
    .select('*, monthly_usage!inner(normalized_tokens, questions_count, documents_count)')
    .eq('org_id', id)
    .eq('is_active', true)
    .eq('monthly_usage.year_month', yearMonth)

  // Also get members without usage this month
  const { data: allMembers } = await supabase
    .from('org_members')
    .select('*')
    .eq('org_id', id)
    .eq('is_active', true)

  // Get auth user emails
  const memberIds = (allMembers ?? []).map(m => m.user_id)
  let emailMap: Record<string, string> = {}
  if (memberIds.length > 0) {
    const { data: authUsers } = await supabase.auth.admin.listUsers()
    if (authUsers?.users) {
      for (const u of authUsers.users) {
        if (memberIds.includes(u.id)) {
          emailMap[u.id] = u.email ?? 'unknown'
        }
      }
    }
  }

  // Merge usage into members
  const usageMap: Record<string, any> = {}
  for (const m of (members ?? [])) {
    const usage = Array.isArray(m.monthly_usage) ? m.monthly_usage[0] : m.monthly_usage
    usageMap[m.user_id] = usage
  }

  const enrichedMembers = (allMembers ?? []).map(m => ({
    ...m,
    email: emailMap[m.user_id] ?? 'unknown',
    normalized_tokens: usageMap[m.user_id]?.normalized_tokens ?? 0,
    questions_count: usageMap[m.user_id]?.questions_count ?? 0,
  }))

  return { org, activeCode: activeCode ?? null, members: enrichedMembers, yearMonth }
}

export default async function OrgDetailPage({ params }: { params: { id: string } }) {
  const data = await getOrgDetails(params.id)
  if (!data) notFound()

  const { org, activeCode, members } = data

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-4">
        <Link 
          href="/orgs" 
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-white transition-colors group"
        >
          <svg className="group-hover:-translate-x-0.5 transition-transform" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          Back to Organizations
        </Link>
        <div className="flex items-center gap-4">
          <h1 className="text-3xl font-bold tracking-tight text-white">{org.name}</h1>
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm ${
            org.is_active 
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
              : 'bg-zinc-800 text-zinc-500 border border-white/5'
          }`}>
            {org.is_active ? 'Active' : 'Inactive'}
          </span>
        </div>
      </div>

      <div className="space-y-6">
        <OrgActions org={org} activeCode={activeCode} />
      </div>

      <div className="pt-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">Active Members ({members.length})</h2>
        </div>

        <div className="rounded-2xl border border-white/[0.04] bg-zinc-900/20 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/[0.04] bg-white/[0.01]">
                <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Member Email</th>
                <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Joined Date</th>
                <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Usage (Mo)</th>
                <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Est. Billing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {members.map((m) => (
                <tr key={m.id} className="group hover:bg-white/[0.02] transition-colors">
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium text-zinc-200">{m.email}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-zinc-500">{new Date(m.joined_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-zinc-400 font-mono">{formatTokens(m.normalized_tokens)}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-zinc-300 font-medium">¥{normalizedToJPY(m.normalized_tokens).toLocaleString()}</span>
                  </td>
                </tr>
              ))}
              {members.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center">
                    <p className="text-sm text-zinc-600 uppercase tracking-widest font-medium">No active members yet</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
