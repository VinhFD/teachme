'use client';

import { useEffect, useState } from 'react';
import { AssignmentsManager } from '@/components/dashboard/assignments-manager';

export default function ClassAssignmentsPage({ params }: { params: { groupId: string } }) {
  const [meta, setMeta] = useState<{ name: string; course: string } | null>(null);

  useEffect(() => {
    (async () => {
      const res = await fetch(`/api/dashboard/study-groups/${params.groupId}`);
      if (res.ok) {
        const data = await res.json();
        setMeta({
          name: data.group.name,
          course: data.group.course.title,
        });
      }
    })();
  }, [params.groupId]);

  return (
    <AssignmentsManager
      groupId={params.groupId}
      groupName={meta?.name}
      courseTitle={meta?.course}
    />
  );
}
