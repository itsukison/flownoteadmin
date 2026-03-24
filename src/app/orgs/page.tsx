import { supabase } from '@/lib/supabase'
import { formatTokens } from '@/lib/constants'
import Link from 'next/link'
import { CreateOrgForm } from './CreateOrgForm'

export const dynamic = 'force-dynamic'

async function getOrgs() {
  const now = new Date()
  const yearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

  const { data: orgs } = await supabase
    .from('organizations')
    .select('*')
    .order('created_at', { ascending: false })

  // Get member counts and active codes for each org
  const enriched = await Promise.all(
    (orgs ?? []).map(async (org) => {
      const [membersRes, codeRes, usageRes] = await Promise.all([
        supabase.from('org_members').select('id', { count: 'exact' }).eq('org_id', org.id).eq('is_active', true),
        supabase.from('activation_codes').select('code').eq('org_id', org.id).eq('is_active', true).limit(1).single(),
        supabase.from('monthly_usage')
          .select('normalized_tokens')
          .eq('year_month', yearMonth)
          .in('user_id',
            (await supabase.from('org_members').select('user_id').eq('org_id', org.id).eq('is_active', true)).data?.map(m => m.user_id) ?? []
          ),
      ])

      const totalUsage = (usageRes.data ?? []).reduce((sum, r) => sum + (r.normalized_tokens || 0), 0)

      return {
        ...org,
        memberCount: membersRes.count ?? 0,
        activeCode: codeRes.data?.code ?? null,
        totalUsage,
      }
    })
  )

  return enriched
}

export default async function OrgsPage() {
  const orgs = await getOrgs()

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Organizations</h1>
          <p className="text-sm text-zinc-500 mt-1">Manage partner organizations and activation codes.</p>
        </div>
      </div>

      <div className="max-w-2xl">
        <CreateOrgForm />
      </div>

      <div className="rounded-2xl border border-white/[0.04] bg-zinc-900/20 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/[0.04] bg-white/[0.01]">
              <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Organization</th>
              <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider text-center">Members</th>
              <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Active Code</th>
              <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Usage (Mo)</th>
              <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider text-center">Status</th>
              <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {orgs.map((org) => (
              <tr key={org.id} className="group hover:bg-white/[0.02] transition-colors">
                <td className="px-6 py-4">
                  <span className="text-sm font-medium text-zinc-200">{org.name}</span>
                </td>
                <td className="px-6 py-4 text-center">
                  <span className="text-sm text-zinc-400">{org.memberCount}</span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm font-mono text-zinc-500 bg-zinc-800/50 px-2 py-1 rounded-md border border-white/[0.02]">
                    {org.activeCode ?? '—'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm text-zinc-400">{formatTokens(org.totalUsage)}</span>
                </td>
                <td className="px-6 py-4 text-center">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm ${
                    org.is_active 
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                      : 'bg-zinc-800 text-zinc-500 border border-white/5'
                  }`}>
                    {org.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <Link 
                    href={`/orgs/${org.id}`} 
                    className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-400 hover:text-white transition-colors group-hover:translate-x-0.5 transform duration-200"
                  >
                    Manage
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                  </Link>
                </td>
              </tr>
            ))}
            {orgs.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <p className="text-sm text-zinc-500">No organizations found.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
