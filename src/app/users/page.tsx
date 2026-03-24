import { supabase } from '@/lib/supabase'
import { formatTokens, normalizedToJPY } from '@/lib/constants'

export const dynamic = 'force-dynamic'

async function getUsers() {
  const now = new Date()
  const yearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const cycleStart = `${yearMonth}-01`

  // Get all auth users
  const { data: authData } = await supabase.auth.admin.listUsers()
  const users = authData?.users ?? []

  // Get all org memberships
  const { data: memberships } = await supabase
    .from('org_members')
    .select('user_id, org_id, is_active, joined_at, organizations(name, normalized_token_limit_per_user)')
    .eq('is_active', true)

  // Get monthly usage
  const { data: usages } = await supabase
    .from('monthly_usage')
    .select('user_id, normalized_tokens')
    .eq('year_month', yearMonth)

  const membershipMap: Record<string, any> = {}
  for (const m of (memberships ?? [])) {
    membershipMap[m.user_id] = m
  }

  const usageMap: Record<string, number> = {}
  for (const u of (usages ?? [])) {
    usageMap[u.user_id] = u.normalized_tokens
  }

  return users.map(u => ({
    id: u.id,
    email: u.email ?? 'unknown',
    created_at: u.created_at,
    orgName: (membershipMap[u.id]?.organizations as any)?.name ?? '—',
    hasOrg: !!membershipMap[u.id],
    normalizedTokens: usageMap[u.id] ?? 0,
    joinedAt: membershipMap[u.id]?.joined_at ?? null,
    tokenLimit: (membershipMap[u.id]?.organizations as any)?.normalized_token_limit_per_user ?? 20_000_000,
    cycleStart,
  }))
}

export default async function UsersPage() {
  const users = await getUsers()

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Users</h1>
        <p className="text-sm text-zinc-500 mt-1">Total platform users: {users.length}</p>
      </div>

      <div className="rounded-2xl border border-white/[0.04] bg-zinc-900/20 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/[0.04] bg-white/[0.01]">
              <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Email</th>
              <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Organization</th>
              <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Usage (Mo)</th>
              <th className="px-1 py-1 text-xs font-semibold text-zinc-500 uppercase tracking-wider"></th>
              <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Billing</th>
              <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {users.map((u) => (
              <tr key={u.id} className="group hover:bg-white/[0.02] transition-colors">
                <td className="px-6 py-4">
                  <span className="text-sm font-medium text-zinc-200">{u.email}</span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm text-zinc-400">{u.orgName}</span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col gap-1.5 min-w-[140px]">
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                      <span>{formatTokens(u.normalizedTokens)}</span>
                      <span>{Math.min(100, u.tokenLimit > 0 ? (u.normalizedTokens / u.tokenLimit) * 100 : 0).toFixed(0)}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden border border-white/[0.02]">
                      {(() => {
                        const pct = Math.min(100, u.tokenLimit > 0 ? (u.normalizedTokens / u.tokenLimit) * 100 : 0)
                        const barColor = pct >= 90 ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]' : pct >= 70 ? 'bg-amber-500' : 'bg-emerald-500'
                        return <div className={`h-full rounded-full transition-all duration-500 ${barColor}`} style={{ width: `${pct}%` }} />
                      })()}
                    </div>
                  </div>
                </td>
                <td className="px-1 py-1"></td>
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="text-sm text-zinc-300 font-medium">¥{normalizedToJPY(u.normalizedTokens).toLocaleString()}</span>
                    <span className="text-[10px] text-zinc-500 font-mono">Cycle Starts: {new Date(`${u.cycleStart}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-center">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm ${
                    u.hasOrg 
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                      : 'bg-zinc-800 text-zinc-500 border border-white/5'
                  }`}>
                    {u.hasOrg ? 'Activated' : 'No Org'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
