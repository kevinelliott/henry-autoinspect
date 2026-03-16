import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();

  const totalCost = (parseFloat(body.labor_cost) || 0) + (parseFloat(body.parts_cost) || 0);

  const { data, error } = await supabase
    .from('inspection_items')
    .insert({
      inspection_id: id,
      category: body.category,
      title: body.title,
      description: body.description || null,
      severity: body.severity,
      labor_cost: body.labor_cost || 0,
      parts_cost: body.parts_cost || 0,
      total_cost: totalCost,
      sort_order: body.sort_order || 0,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  // Update inspection total
  const { data: items } = await supabase
    .from('inspection_items')
    .select('total_cost')
    .eq('inspection_id', id);

  const total = items?.reduce((sum, i) => sum + parseFloat(i.total_cost || '0'), 0) || 0;
  await supabase.from('inspections').update({ total_estimate: total }).eq('id', id);

  return NextResponse.json(data);
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const { data, error } = await supabase
    .from('inspection_items')
    .select('*, inspection_photos(*)')
    .eq('inspection_id', id)
    .order('sort_order');

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}
