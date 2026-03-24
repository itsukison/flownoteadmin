import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { generateActivationCode } from '@/lib/constants'

export async function POST(req: NextRequest) {
  const { name } = await req.json()
  if (!name?.trim()) {
    return NextResponse.json({ error: 'Name required' }, { status: 400 })
  }

  // Create org
  const { data: org, error: orgErr } = await supabase
    .from('organizations')
    .insert({ name: name.trim() })
    .select()
    .single()

  if (orgErr) {
    return NextResponse.json({ error: orgErr.message }, { status: 500 })
  }

  // Generate first activation code
  const code = generateActivationCode()
  const { error: codeErr } = await supabase
    .from('activation_codes')
    .insert({ org_id: org.id, code })

  if (codeErr) {
    return NextResponse.json({ error: codeErr.message }, { status: 500 })
  }

  return NextResponse.json({ org, code })
}
