import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateToken } from '@/lib/auth';
import { DEV_ACCOUNTS, isDevQuickLoginEnabled, type DevAccountKey } from '@/lib/dev-accounts';
import { getHomePath } from '@/shared/auth-roles';

export async function GET(request: NextRequest) {
  if (!isDevQuickLoginEnabled()) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const as = request.nextUrl.searchParams.get('as') as DevAccountKey | null;
  if (!as || !(as in DEV_ACCOUNTS)) {
    return NextResponse.json(
      { error: 'Use ?as=teacher or ?as=vinhvu' },
      { status: 400 }
    );
  }

  const account = DEV_ACCOUNTS[as];
  const user = await prisma.user.findUnique({ where: { email: account.email } });

  if (!user || !user.is_active) {
    return NextResponse.json(
      { error: `User ${account.email} not found. Run: npm run db:seed` },
      { status: 404 }
    );
  }

  const token = generateToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  const redirectPath = getHomePath(user.role);
  const redirectUrl = new URL(redirectPath, request.url);
  const response = NextResponse.redirect(redirectUrl);

  response.cookies.set('auth-token', token, {
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  });

  return response;
}
