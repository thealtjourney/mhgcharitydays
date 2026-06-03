'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { ImagePlus, Loader2, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { CATEGORIES } from '@/lib/types';
import type { Category } from '@/lib/types';
import { categoryLabel } from '@/components/category-icon';

const MAX_HELPERS = 10;

export function NewListingForm() {
  const router = useRouter();
  const [title, setTitle] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [location, setLocation] = React.useState('');
  const [postcode, setPostcode] = React.useState('');
  const [date, setDate] = React.useState('');
  const [helpers, setHelpers] = React.useState('3');
  const [duration, setDuration] = React.useState<'3.5' | '7'>('7');
  const [category, setCategory] = React.useState<Category>('gardening');
  const [photoUrl, setPhotoUrl] = React.useState<string | null>(null);
  const [uploading, setUploading] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    setUploading(false);
    if (!res.ok) {
      setError('Upload failed.');
      return;
    }
    const data = (await res.json()) as { url: string };
    setPhotoUrl(data.url);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const helpersNum = Math.max(1, Math.min(MAX_HELPERS, parseInt(helpers || '1', 10)));
    const res = await fetch('/api/listings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        description,
        location,
        postcode: postcode || null,
        date,
        helpers_needed: helpersNum,
        duration_hours: Number(duration),
        category,
        photo_url: photoUrl,
      }),
    });
    if (!res.ok) {
      const t = await res.text();
      setError(t || 'Could not create listing.');
      setSubmitting(false);
      return;
    }
    const data = (await res.json()) as { id: string };
    router.push(`/listings/${data.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit}>
      <Card>
        <CardContent className="space-y-6 p-7">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              required
              maxLength={120}
              placeholder="e.g. Repaint the Riverside community room"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="desc">Description</Label>
            <Textarea
              id="desc"
              required
              rows={6}
              placeholder="What needs doing, who it's for, and anything helpers should bring."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
            <div className="space-y-2">
              <Label htmlFor="loc">Location</Label>
              <Input
                id="loc"
                required
                placeholder="e.g. Marlborough Way, Leicester"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="postcode">Postcode (optional)</Label>
              <Input
                id="postcode"
                placeholder="LE3 8RS"
                value={postcode}
                onChange={(e) => setPostcode(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="duration">Duration</Label>
              <Select value={duration} onValueChange={(v) => setDuration(v as '3.5' | '7')}>
                <SelectTrigger id="duration">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Full day · 7 hours</SelectItem>
                  <SelectItem value="3.5">Half day · 3.5 hours</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="helpers">Helpers needed</Label>
              <Input
                id="helpers"
                type="number"
                min={1}
                max={MAX_HELPERS}
                value={helpers}
                onChange={(e) => setHelpers(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Up to {MAX_HELPERS}.</p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="cat">Category</Label>
            <Select value={category} onValueChange={(v) => setCategory(v as Category)}>
              <SelectTrigger id="cat">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {categoryLabel(c)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Photo (optional)</Label>
            <div className="flex items-center gap-4">
              <label className="inline-flex h-24 w-40 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-border bg-muted/40 transition-colors hover:bg-muted">
                {photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photoUrl} alt="" className="h-full w-full object-cover" />
                ) : uploading ? (
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                ) : (
                  <span className="flex flex-col items-center gap-1 text-xs text-muted-foreground">
                    <ImagePlus className="h-5 w-5" />
                    Upload
                  </span>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={onFile}
                  disabled={uploading}
                />
              </label>
              <div className="text-xs text-muted-foreground">
                <p>One photo — JPG or PNG.</p>
                {photoUrl && (
                  <button
                    type="button"
                    onClick={() => setPhotoUrl(null)}
                    className="mt-1 inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-3 w-3" /> Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          {error && (
            <div className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => history.back()}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting} size="lg">
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Posting…
                </>
              ) : (
                <>
                  <Check className="h-4 w-4" /> Post listing
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
