import { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { db } from '@/prisma/db';
import { getCurrentOrg } from '@/lib/auth';
import LogoutButton from '@/components/LogoutButton';

interface EventItem {
  id: string;
  title: string;
  slug: string;
  date: string;
  mode: string;
  venue: string;
  status: string;
  maxRegistrations: number;
}

async function DashboardContent() {
  const org = await getCurrentOrg();
  if (!org) {
    redirect('/login');
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rawEvents = await (db as any).orm.Event.where({ orgId: org.id }).all();
  const events: EventItem[] = Array.isArray(rawEvents) ? rawEvents : [];
  const publishedCount = events.filter((e) => e.status === 'published').length;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Organization Dashboard
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">{org.name}</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            {org.email} · {org.phone}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/events/new"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            + Create Event
          </Link>
          <LogoutButton />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-sm text-slate-500">Total Events</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{events.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-sm text-slate-500">Published Events</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{publishedCount}</p>
        </div>
      </div>

      <div className="mt-8 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">Your Events</h2>
        </div>

        {events.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-600">
            No events yet. Click <strong>+ Create Event</strong> to publish your first one.
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="px-6 py-4 flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">{ev.title}</span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                      {ev.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {ev.date} · {ev.mode} · {ev.venue}
                  </p>
                </div>

                <div className="flex items-center gap-4 text-sm">
                  <Link
                    href={`/event/${ev.slug}`}
                    className="text-indigo-600 font-medium hover:underline"
                  >
                    Public Page
                  </Link>
                  <Link
                    href={`/events/${ev.id}/manage`}
                    className="text-slate-700 font-medium hover:underline"
                  >
                    Attendees &amp; Manage
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-slate-50 px-6 py-10">
      <Suspense
        fallback={
          <div className="max-w-5xl mx-auto text-sm text-slate-600">Loading dashboard...</div>
        }
      >
        <DashboardContent />
      </Suspense>
    </div>
  );
}