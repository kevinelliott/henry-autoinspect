import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const token = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);

  // Create or find vehicle
  let vehicleId = body.vehicle_id;
  if (!vehicleId) {
    const { data: vehicle, error: vErr } = await supabase
      .from('vehicles')
      .insert({
        shop_id: body.shop_id,
        customer_name: body.customer_name,
        customer_email: body.customer_email || null,
        customer_phone: body.customer_phone || null,
        year: body.year || null,
        make: body.make,
        model: body.model,
        vin: body.vin || null,
        license_plate: body.license_plate || null,
        mileage: body.mileage || null,
      })
      .select()
      .single();
    if (vErr) return NextResponse.json({ error: vErr.message }, { status: 400 });
    vehicleId = vehicle.id;
  }

  const { data, error } = await supabase
    .from('inspections')
    .insert({
      shop_id: body.shop_id,
      vehicle_id: vehicleId,
      technician_name: body.technician_name,
      customer_token: token,
      notes: body.notes || null,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}

export async function GET(req: NextRequest) {
  const shopId = req.nextUrl.searchParams.get('shop_id');
  if (!shopId) return NextResponse.json({ error: 'shop_id required' }, { status: 400 });

  const { data, error } = await supabase
    .from('inspections')
    .select('*, vehicles(*), inspection_items(*)')
    .eq('shop_id', shopId)
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}
