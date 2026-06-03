import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { AppHeader } from '@/components/app-header';
import { getCurrentUser } from '@/lib/auth';
import { NewListingForm } from './form';

export default function NewListingPage() {
  const user = getCurrentUser();
  if (!user) redirect('/sign-in');

  return (
    <>
      <AppHeader />
      <main className="container mx-auto max-w-3xl px-6 py-10">
        <Link
          href="/listings"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to listings
        </Link>
        <div className="mt-4">
          <h1 className="text-3xl font-semibold tracking-tight">Create a listing</h1>
          <p className="mt-1 max-w-xl text-muted-foreground">
            Tell colleagues what you need help with. Be specific about the day, the location, and
            what helpers should expect.
          </p>
        </div>
        <div className="mt-8">
          <NewListingForm />
        </div>
      </main>
    </>
  );
}
