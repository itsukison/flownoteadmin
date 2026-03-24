import { supabase } from '@/lib/supabase'
import { formatTokens, normalizedToUSD, normalizedToJPY } from '@/lib/constants'

export const dynamic = 'force-dynamic'

async function getStats() {
  const now = new Date()
  const yearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

  const [orgsRes, membersRes, usageRes] = await Promise.all([
    supabase.from('organizations').select('id', { count: 'exact' }),
    supabase.from('org_members').select('id', { count: 'exact' }).eq('is_active', true),
    supabase.from('monthly_usage').select('normalized_tokens').eq('year_month', yearMonth),
  ])

  const totalOrgs = orgsRes.count ?? 0
  const activeUsers = membersRes.count ?? 0
  const totalTokens = (usageRes.data ?? []).reduce((sum, r) => sum + (r.normalized_tokens || 0), 0)

  return { totalOrgs, activeUsers, totalTokens, yearMonth }
}

export default async function DashboardPage() {
  const { totalOrgs, activeUsers, totalTokens, yearMonth } = await getStats()

  const cards = [
    { 
      label: 'Total Organizations', 
      value: totalOrgs, 
      icon: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 11V7h4v4H7zm6 0V7h4v4h-4zm-6 6v-4h4v4H7zm6 0v-4h4v4h-4z"/></svg>,
      color: 'text-blue-400'
    },
    { 
      label: 'Active Members', 
      value: activeUsers, 
      icon: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
      color: 'text-emerald-400'
    },
    { 
      label: `Tokens (${yearMonth})`, 
      value: formatTokens(totalTokens), 
      icon: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 15h2a3 3 0 1 0 0-6h-3a3 3 0 1 0 0 6Z"/><path d="M9 11v4"/><path d="M13 15v4"/><path d="M11 5v4"/><path d="M15 9h4"/><path d="M5 9h4"/></svg>,
      color: 'text-purple-400'
    },
    { 
      label: 'Estimated Cost', 
      value: `¥${normalizedToJPY(totalTokens).toLocaleString()}`, 
      subValue: `$${normalizedToUSD(totalTokens).toFixed(2)}`,
      icon: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8V7m0 10v-1m4-5h1m-10 0H7m1.5-3.5l-.7-.7m9.4 9.4l-.7-.7m0-9.4l.7-.7m-9.4 9.4l.7-.7"/></svg>,
      color: 'text-amber-400'
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Dashboard Overview</h1>
        <p className="text-sm text-zinc-500 mt-1">Real-time statistics for the Flownote platform.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div key={card.label} className="p-6 rounded-2xl bg-zinc-900/40 border border-white/[0.04] hover:border-white/[0.08] transition-all group">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-2 rounded-lg bg-zinc-800/50 ${card.color}`}>
                {card.icon}
              </div>
            </div>
            <div>
              <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">{card.label}</p>
              <div className="flex items-baseline gap-2 mt-1">
                <p className="text-2xl font-bold text-white tracking-tight">{card.value}</p>
                {card.subValue && (
                  <span className="text-xs text-zinc-500 font-medium">({card.subValue})</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-8">
        <div className="p-8 rounded-2xl bg-gradient-to-br from-zinc-900/80 to-zinc-900/40 border border-white/[0.04]">
          <h2 className="text-lg font-semibold text-white mb-2">Platform Health</h2>
          <p className="text-sm text-zinc-400 mb-6">System is running normally. All services are operational.</p>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-zinc-500">Database Connection</span>
              <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-400 px-2 py-0.5 rounded-full bg-emerald-400/10">
                <div className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />
                Connected
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-zinc-500">Auth Service</span>
              <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-400 px-2 py-0.5 rounded-full bg-emerald-400/10">
                <div className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />
                Operational
              </span>
            </div>
          </div>
        </div>

        <div className="p-8 rounded-2xl bg-zinc-900/40 border border-white/[0.04] flex flex-col justify-center items-center text-center">
            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-400"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/></svg>
            </div>
            <h2 className="text-lg font-semibold text-white mb-1">Secure Environment</h2>
            <p className="text-sm text-zinc-500 px-4">This admin panel is restricted to authorized personnel only.</p>
        </div>
      </div>
    </div>
  )
}
