import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json()
  const updates: Record<string, any> = {}

  if (body.name !== undefined) updates.name = body.name
  if (body.normalized_token_limit_per_user !== undefined) updates.normalized_token_limit_per_user = body.normalized_token_limit_per_user
  if (body.max_users !== undefined) updates.max_users = body.max_users
  if (body.is_active !== undefined) updates.is_active = body.is_active

  updates.updated_at = new Date().toISOString()

  const { data, error } = await supabase
    .from('organizations')
    .update(updates)
    .eq('id', params.id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = await supabase.from('organizations').delete().eq('id', params.id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
