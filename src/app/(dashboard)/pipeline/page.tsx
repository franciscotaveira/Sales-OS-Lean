'use client';

import { KanbanBoard } from '@/components/pipeline/KanbanBoard';
import { DashboardLayout } from '@/components/layout/DashboardLayout';

export default function PipelinePage() {
  return (
    <DashboardLayout>
      <KanbanBoard />
    </DashboardLayout>
  );
}