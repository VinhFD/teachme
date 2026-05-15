import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { assertTeacherOwnsGroup } from '@/lib/lms';
import { prisma } from '@/lib/prisma';

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { groupId: string; sessionNumber: string; materialId: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const group = await assertTeacherOwnsGroup(params.groupId, user.userId);
    if (!group) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const material = await prisma.sessionMaterial.findFirst({
      where: {
        id: params.materialId,
        session_log: { study_group_id: params.groupId },
      },
    });

    if (!material) {
      return NextResponse.json({ error: 'Material not found' }, { status: 404 });
    }

    await prisma.sessionMaterial.delete({ where: { id: params.materialId } });
    return NextResponse.json({ message: 'Deleted' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
