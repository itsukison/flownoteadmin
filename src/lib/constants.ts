export const JPY_RATE = 150
export const COST_PER_MILLION_USD = 0.10 // $0.10 per 1M normalized tokens

// Characters for activation code generation (excluding confusables I/O/0/1)
export const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function generateActivationCode(): string {
  let code = 'FN-'
  for (let i = 0; i < 6; i++) {
    code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]
  }
  return code
}

export function formatTokens(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`
  return n.toLocaleString()
}

export function normalizedToUSD(tokens: number): number {
  return (tokens / 1_000_000) * COST_PER_MILLION_USD
}

export function normalizedToJPY(tokens: number): number {
  return Math.round(normalizedToUSD(tokens) * JPY_RATE)
}
