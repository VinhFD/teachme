import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { generateToken, createAuthResponse } from '@/lib/auth';
import { linkRegistrationsByPhone } from '@/lib/student';

const PHONE_RE = /^[0-9]{10,11}$/;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, role = 'teacher', name, phone, location } = body;

    if (!email || !password) {
      return new Response(
        JSON.stringify({ error: 'Email and password are required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const allowedRoles = ['teacher', 'admin', 'student'];
    if (!allowedRoles.includes(role)) {
      return new Response(
        JSON.stringify({ error: 'Invalid role' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (role === 'student') {
      if (!name?.trim() || !phone?.trim()) {
        return new Response(
          JSON.stringify({ error: 'Họ tên và số điện thoại là bắt buộc' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
      const cleanPhone = phone.replace(/\s+/g, '');
      if (!PHONE_RE.test(cleanPhone)) {
        return new Response(
          JSON.stringify({ error: 'Số điện thoại không hợp lệ (10–11 chữ số)' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return new Response(
        JSON.stringify({ error: 'Email đã được sử dụng' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const password_hash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        password_hash,
        role,
        is_active: true,
        ...(role === 'student' && {
          student_profile: {
            create: {
              name: name.trim(),
              phone: phone.replace(/\s+/g, ''),
              location: location?.trim() || null,
            },
          },
        }),
      },
    });

    if (role === 'student') {
      await linkRegistrationsByPhone(user.id, phone);
    }

    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return createAuthResponse(
      {
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
        },
        token,
      },
      token
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to register';
    console.error('Register error:', error);
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
