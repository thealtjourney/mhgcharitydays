'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import type { Directorate, User } from '@/lib/types';

export function SignInForm({
  users,
  defaultUserId,
}: {
  users: User[];
  defaultUserId: string;
}) {
  const router = useRouter();
  const [userId, setUserId] = React.useState<string>(defaultUserId);
  const [pending, setPending] = React.useState(false);

  const byDirectorate = users.reduce<Record<Directorate, User[]>>(
    (acc, u) => {
      const d = u.directorate as Directorate;
      (acc[d] ||= []).push(u);
      return acc;
    },
    {} as Record<Directorate, User[]>
  );

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    const res = await fetch('/api/auth/sign-in', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId }),
    });
    if (res.ok) {
      router.push('/');
      router.refresh();
    } else {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="user">Sign in as</Label>
        <Select value={userId} onValueChange={setUserId}>
          <SelectTrigger id="user" className="h-12 text-base">
            <SelectValue placeholder="Pick a teammate" />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(byDirectorate) as Directorate[]).map((d) => (
              <SelectGroup key={d}>
                <SelectLabel>{d}</SelectLabel>
                {byDirectorate[d].map((u) => (
                  <SelectItem key={u.id} value={u.id}>
                    <div className="flex flex-col">
                      <span className="font-medium">
                        {u.name}
                        {u.is_admin === 1 ? ' · Admin' : ''}
                      </span>
                      <span className="text-xs text-muted-foreground">{u.job_title}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectGroup>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? 'Signing in…' : 'Sign in'}
        {!pending && <ArrowRight className="h-4 w-4" />}
      </Button>
    </form>
  );
}
