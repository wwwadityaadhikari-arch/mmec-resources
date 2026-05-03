import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabaseAdmin';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { type } = await req.json();
    if (!['view', 'download'].includes(type)) {
      return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
    }

    const supabase = createAdminClient();
    const field = type === 'download' ? 'downloads' : 'views';

    // Increment counter using RPC
    const { error } = await supabase.rpc('increment_counter', {
      row_id: params.id,
      column_name: field,
    });

    // Fallback: manual increment if RPC not set up
    if (error) {
      const { data: current } = await supabase
        .from('resources')
        .select(field)
        .eq('id', params.id)
        .single();

      if (current) {
        await supabase
          .from('resources')
          .update({ [field]: ((current as Record<string, number>)[field] || 0) + 1 })
          .eq('id', params.id);
      }
    }

    return NextResponse.json({ ok: true });
  } catch {
    // Silently fail — tracking is non-critical
    return NextResponse.json({ ok: true });
  }
}
