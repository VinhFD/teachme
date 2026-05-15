import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireStudent, linkRegistrationsByPhone } from '@/lib/student';

const PHONE_RE = /^[0-9]{10,11}$/;

export async function GET() {
  try {
    const ctx = await requireStudent();
    if (!ctx) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json(ctx.profile);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load profile';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const ctx = await requireStudent();
    if (!ctx) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, phone, location, avatar_url } = body;

    if (phone !== undefined) {
      const clean = String(phone).replace(/\s+/g, '');
      if (!PHONE_RE.test(clean)) {
        return NextResponse.json({ error: 'Số điện thoại không hợp lệ' }, { status: 400 });
      }
    }

    const updated = await prisma.studentProfile.update({
      where: { user_id: ctx.user.userId },
      data: {
        ...(name !== undefined && { name: String(name).trim() }),
        ...(phone !== undefined && { phone: String(phone).replace(/\s+/g, '') }),
        ...(location !== undefined && { location: location?.trim() || null }),
        ...(avatar_url !== undefined && { avatar_url: avatar_url || null }),
      },
    });

    if (phone !== undefined) {
      await linkRegistrationsByPhone(ctx.user.userId, updated.phone);
    }

    return NextResponse.json(updated);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update profile';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
