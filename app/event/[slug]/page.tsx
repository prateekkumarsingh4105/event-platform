import { Suspense } from 'react';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { db } from '@/prisma/db';
import RegisterForm, { FormFieldItem, TicketOption } from '@/components/RegisterForm';

async function PublicEventContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  await connection();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const event = await (db as any).orm.Event.where({ slug }).first();
  if (!event) {
    notFound();
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rawRegs = await (db as any).orm.Registration.where({ eventId: event.id }).all();
  const registeredCount = Array.isArray(rawRegs) ? rawRegs.length : 0;
  const seatsRemaining = Math.max(0, Number(event.maxRegistrations || 0) - registeredCount);
  const isOpen = event.status === 'published' && seatsRemaining > 0;

  let tickets: TicketOption[] = [];
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rawTickets = await (db as any).orm.TicketCategory.where({ eventId: event.id }).all();
    tickets = Array.isArray(rawTickets) ? rawTickets : [];
  } catch {
    tickets = [];
  }

  let formFields: FormFieldItem[] = [
    { name: 'name', label: 'Full Name', type: 'text', required: true },
    { name: 'email', label: 'Email Address', type: 'email', required: true },
    { name: 'phone', label: 'Phone Number', type: 'tel', required: false },
  ];

  try {
    if (event.formFields) {
      const parsed =
        typeof event.formFields === 'string'
          ? JSON.parse(event.formFields)
          : event.formFields;
      if (Array.isArray(parsed) && parsed.length > 0) {
        formFields = parsed;
      }
    }
  } catch {
    // Keep default fields
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            {event.category}
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
            {event.status === 'published'
              ? `${seatsRemaining} seats left`
              : `Status: ${event.status}`}
          </span>
        </div>

        <h1 className="text-3xl font-bold text-slate-900 mt-4">{event.title}</h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5 rounded-lg bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700">
          <div>
            <span className="font-semibold text-slate-900">Date:</span> {event.date}
          </div>
          <div>
            <span className="font-semibold text-slate-900">Time:</span> {event.startTime} –{' '}
            {event.endTime}
          </div>
          <div>
            <span className="font-semibold text-slate-900">Mode:</span> {event.mode}
          </div>
          <div>
            <span className="font-semibold text-slate-900">Venue:</span> {event.venue}
          </div>
          <div>
            <span className="font-semibold text-slate-900">Organizer:</span>{' '}
            {event.organizerDetails}
          </div>
          <div>
            <span className="font-semibold text-slate-900">Contact:</span> {event.contactInfo}
          </div>
        </div>

        <div className="mt-6">
          <h2 className="text-base font-semibold text-slate-900">About This Event</h2>
          <p className="text-sm text-slate-700 mt-2 whitespace-pre-line leading-relaxed">
            {event.description}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">Register for this Event</h2>
        {!isOpen ? (
          <p className="mt-3 text-sm text-slate-600">
            {event.status !== 'published'
              ? 'Registrations are currently closed for this event.'
              : 'This event has reached maximum capacity.'}
          </p>
        ) : (
          <div className="mt-4">
            <RegisterForm
              eventId={event.id}
              slug={event.slug}
              formFields={formFields}
              tickets={tickets}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default function PublicEventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="min-h-screen bg-slate-50 px-6 py-10">
      <Suspense
        fallback={
          <div className="max-w-3xl mx-auto text-sm text-slate-600">Loading event details...</div>
        }
      >
        <PublicEventContent params={params} />
      </Suspense>
    </div>
  );
}