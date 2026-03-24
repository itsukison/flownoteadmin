import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { generateActivationCode } from '@/lib/constants'

// POST — generate a new code (deactivates existing ones)
export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  // Deactivate all existing codes for this org
  await supabase
    .from('activation_codes')
    .update({ is_active: false, deactivated_at: new Date().toISOString() })
    .eq('org_id', params.id)
    .eq('is_active', true)

  // Create new code
  const code = generateActivationCode()
  const { data, error } = await supabase
    .from('activation_codes')
    .insert({ org_id: params.id, code })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

// DELETE — deactivate the active code
export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = await supabase
    .from('activation_codes')
    .update({ is_active: false, deactivated_at: new Date().toISOString() })
    .eq('org_id', params.id)
    .eq('is_active', true)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
