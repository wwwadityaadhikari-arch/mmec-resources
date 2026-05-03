import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabaseAdmin';
import { getAdminSession } from '@/lib/auth';

// GET /api/resources — list all resources
export async function GET(req: NextRequest) {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('resources')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return NextResponse.json({ resources: data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST /api/resources — upload a new resource (admin only)
export async function POST(req: NextRequest) {
  try {
    const isAdmin = await getAdminSession();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 });

    const title = formData.get('title') as string;
    const subject = formData.get('subject') as string;
    const subject_code = formData.get('subject_code') as string;
    const semester = Number(formData.get('semester'));
    const year = formData.get('year') ? Number(formData.get('year')) : null;
    const exam_type = formData.get('exam_type') as string;
    const branch = formData.get('branch') as string;
    const tagsRaw = formData.get('tags') as string;
    const tags = tagsRaw
      ? tagsRaw.split(',').map((t) => t.trim()).filter(Boolean)
      : [];

    if (!title || !subject || !semester || !exam_type) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const supabase = createAdminClient();

    // Upload file to Supabase Storage
    const fileExt = file.name.split('.').pop() || 'pdf';
    const timestamp = Date.now();
    const sanitizedTitle = title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const fileName = `${exam_type}/${semester}/${sanitizedTitle}_${timestamp}.${fileExt}`;

    const arrayBuffer = await file.arrayBuffer();
    const uint8 = new Uint8Array(arrayBuffer);

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('resources')
      .upload(fileName, uint8, {
        contentType: file.type || 'application/pdf',
        upsert: false,
      });

    if (uploadError) throw uploadError;

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('resources')
      .getPublicUrl(fileName);

    // Save to database
    const { data: resource, error: dbError } = await supabase
      .from('resources')
      .insert({
        title,
        subject,
        subject_code: subject_code || null,
        semester,
        year,
        exam_type,
        branch: branch || null,
        tags,
        file_url: urlData.publicUrl,
        file_name: file.name,
        file_size: file.size,
        views: 0,
        downloads: 0,
      })
      .select()
      .single();

    if (dbError) throw dbError;

    return NextResponse.json({ resource }, { status: 201 });
  } catch (err: any) {
    console.error('Upload error:', err);
    return NextResponse.json({ error: err.message || 'Upload failed' }, { status: 500 });
  }
}
