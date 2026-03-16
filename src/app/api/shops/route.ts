import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  const { name } = await req.json();
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const { data, error } = await supabase
    .from('shops')
    .insert({ name, slug })
    .select()
    .single();

  if (error) {
    // Try with random suffix if slug exists
    const { data: retry, error: retryErr } = await supabase
      .from('shops')
      .insert({ name, slug: `${slug}-${Math.random().toString(36).slice(2, 6)}` })
      .select()
      .single();
    if (retryErr) return NextResponse.json({ error: retryErr.message }, { status: 400 });
    return NextResponse.json(retry);
  }
  return NextResponse.json(data);
}
