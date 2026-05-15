'use client';

import { GroupLmsManager } from '@/components/dashboard/group-lms-manager';

export default function ClassSessionsPage({ params }: { params: { groupId: string } }) {
  return <GroupLmsManager groupId={params.groupId} />;
}
