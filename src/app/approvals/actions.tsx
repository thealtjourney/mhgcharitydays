'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ApprovalActions({ approvalId }: { approvalId: string }) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);

  async function call(action: 'approve' | 'decline') {
    setPending(true);
    const res = await fetch(`/api/approvals/${approvalId}/${action}`, { method: 'POST' });
    setPending(false);
    if (res.ok) router.refresh();
    else alert(await res.text());
  }

  return (
    <div className="flex shrink-0 gap-2">
      <Button
        size="sm"
        variant="sage"
        disabled={pending}
        onClick={() => call('approve')}
      >
        <Check className="h-4 w-4" /> Approve
      </Button>
      <Button
        size="sm"
        variant="outline"
        disabled={pending}
        onClick={() => call('decline')}
      >
        <X className="h-4 w-4" /> Decline
      </Button>
    </div>
  );
}
