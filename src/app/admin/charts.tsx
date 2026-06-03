'use client';

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import type { Category } from '@/lib/types';
import { categoryLabel } from '@/components/category-icon';

const WARMTH = '#c75330';
const SAGE = '#386f51';

export function CategoriesChart({ data }: { data: Array<{ category: Category; hours: number }> }) {
  const rows = data.map((d) => ({ name: categoryLabel(d.category), hours: d.hours }));
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <BarChart data={rows} margin={{ top: 16, right: 8, left: -16, bottom: 8 }}>
          <CartesianGrid stroke="#f0e6df" vertical={false} />
          <XAxis
            dataKey="name"
            tickLine={false}
            axisLine={false}
            fontSize={11}
            interval={0}
            angle={-15}
            textAnchor="end"
            height={56}
          />
          <YAxis tickLine={false} axisLine={false} fontSize={11} />
          <Tooltip
            cursor={{ fill: '#fdf7f3' }}
            contentStyle={{ borderRadius: 8, border: '1px solid #f0e6df', fontSize: 12 }}
            formatter={(v: number) => [`${v} hrs`, 'Delivered']}
          />
          <Bar dataKey="hours" fill={WARMTH} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DirectoratesChart({ data }: { data: Array<{ directorate: string; hours: number }> }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 16, right: 8, left: -16, bottom: 8 }}>
          <CartesianGrid stroke="#f0e6df" vertical={false} />
          <XAxis dataKey="directorate" tickLine={false} axisLine={false} fontSize={11} />
          <YAxis tickLine={false} axisLine={false} fontSize={11} />
          <Tooltip
            cursor={{ fill: '#f3f8f5' }}
            contentStyle={{ borderRadius: 8, border: '1px solid #e2efe7', fontSize: 12 }}
            formatter={(v: number) => [`${v} hrs`, 'Delivered']}
          />
          <Bar dataKey="hours" fill={SAGE} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
