import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();

  // Verify all items have decisions
  const { data: items } = await supabase
    .from('inspection_items')
    .select('id, customer_decision, total_cost, severity')
    .eq('inspection_id', id);

  if (!items || items.length === 0) {
    return NextResponse.json({ error: 'No items found' }, { status: 400 });
  }

  // Items that need decisions (not pass severity)
  const actionableItems = items.filter(i => i.severity !== 'pass');
  const undecided = actionableItems.filter(i => !i.customer_decision);

  if (undecided.length > 0) {
    return NextResponse.json({
      error: `${undecided.length} item(s) still need your decision. You must approve, decline, or defer every finding before signing.`,
      undecided: undecided.map(i => i.id),
    }, { status: 400 });
  }

  // Calculate approved total
  const approvedTotal = items
    .filter(i => i.customer_decision === 'approved')
    .reduce((sum, i) => sum + parseFloat(i.total_cost || '0'), 0);

  // Determine status
  const allDeclined = actionableItems.every(i => i.customer_decision === 'declined');
  const status = allDeclined ? 'declined' : 'approved';

  const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';

  const { error } = await supabase
    .from('inspections')
    .update({
      status,
      approved_total: approvedTotal,
      customer_signed_name: body.signed_name,
      customer_signed_at: new Date().toISOString(),
      customer_ip: ip,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ success: true, status, approved_total: approvedTotal });
}
