import { NextRequest, NextResponse } from 'next/server';
import { createAdminToken, verifyAdminToken } from '@/lib/auth';
import { cookies } from 'next/headers';

// GET /api/auth — check session
export async function GET() {
  const cookieStore = cookies();
  const token = cookieStore.get('admin_token')?.value;

  if (!token) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  const valid = await verifyAdminToken(token);
  if (!valid) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  return NextResponse.json({
    authenticated: true,
    email: process.env.ADMIN_EMAIL,
  });
}

// POST /api/auth — login
export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      return NextResponse.json(
        { error: 'Admin credentials not configured. Set ADMIN_EMAIL and ADMIN_PASSWORD in .env' },
        { status: 500 }
      );
    }

    if (email !== adminEmail || password !== adminPassword) {
      // Slight delay to prevent brute force
      await new Promise((r) => setTimeout(r, 500));
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const token = await createAdminToken();

    const response = NextResponse.json({ authenticated: true });
    response.cookies.set('admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24, // 24 hours
      path: '/',
    });

    return response;
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// DELETE /api/auth — logout
export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.delete('admin_token');
  return response;
}
