'use client';

import { ClassDetailManager } from '@/components/dashboard/class-detail-manager';

export default function ClassDetailPage({ params }: { params: { groupId: string } }) {
  return <ClassDetailManager groupId={params.groupId} />;
}
