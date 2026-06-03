'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function OverrideButton({ approvalId }: { approvalId: string }) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);

  async function run() {
    if (!confirm('Force-approve on the manager\'s behalf?')) return;
    setPending(true);
    const res = await fetch(`/api/approvals/${approvalId}/override`, { method: 'POST' });
    setPending(false);
    if (res.ok) router.refresh();
    else alert(await res.text());
  }

  return (
    <Button size="sm" variant="outline" onClick={run} disabled={pending}>
      <ShieldCheck className="h-3.5 w-3.5" /> Override
    </Button>
  );
}
