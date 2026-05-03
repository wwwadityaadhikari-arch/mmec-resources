import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabaseAdmin';
import { getAdminSession } from '@/lib/auth';

// DELETE /api/resources/[id]
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const isAdmin = await getAdminSession();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const supabase = createAdminClient();
    const { id } = params;

    // Get resource first to get file path
    const { data: resource, error: fetchError } = await supabase
      .from('resources')
      .select('file_url, file_name')
      .eq('id', id)
      .single();

    if (fetchError || !resource) {
      return NextResponse.json({ error: 'Resource not found' }, { status: 404 });
    }

    // Extract storage path from URL
    const url = new URL(resource.file_url);
    const pathMatch = url.pathname.match(/\/storage\/v1\/object\/public\/resources\/(.+)/);
    if (pathMatch) {
      await supabase.storage.from('resources').remove([pathMatch[1]]);
    }

    // Delete from database
    const { error: deleteError } = await supabase
      .from('resources')
      .delete()
      .eq('id', id);

    if (deleteError) throw deleteError;

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST /api/resources/[id]/track
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  // This is handled by /api/resources/[id]/track route
  return NextResponse.json({ ok: true });
}
