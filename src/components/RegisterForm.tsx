'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export interface FormFieldItem {
  name: string;
  label: string;
  type: string;
  required?: boolean;
}

export interface TicketOption {
  id: string;
  name: string;
  price?: number;
  capacity?: number;
}

interface RegisterFormProps {
  eventId: string;
  slug: string;
  formFields?: FormFieldItem[];
  tickets?: TicketOption[];
}

export default function RegisterForm({
  eventId,
  slug,
  formFields = [],
  tickets = [],
}: RegisterFormProps) {
  const router = useRouter();
  const [attendeeName, setAttendeeName] = useState('');
  const [attendeeEmail, setAttendeeEmail] = useState('');
  const [ticketCategoryId, setTicketCategoryId] = useState(tickets[0]?.id ?? '');
  const [extraAnswers, setExtraAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [regCode, setRegCode] = useState('');
  const [loading, setLoading] = useState(false);

  const customFields = formFields.filter(
    (f) => f.name !== 'name' && f.name !== 'email'
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const answersPayload = {
        name: attendeeName.trim(),
        email: attendeeEmail.trim(),
        ...extraAnswers,
      };

      const res = await fetch(`/api/events/${slug}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId,
          attendeeName: attendeeName.trim(),
          attendeeEmail: attendeeEmail.trim(),
          ticketCategoryId: ticketCategoryId || null,
          answers: answersPayload,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Registration failed. Please try again.');
        return;
      }

      setRegCode(data.regCode || 'CONFIRMED');
      router.refresh();
    } catch {
      setError('Network error while submitting registration.');
    } finally {
      setLoading(false);
    }
  }

  if (regCode) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900">
        <p className="text-base font-semibold">Registration Confirmed!</p>
        <p className="text-sm mt-1">
          Your registration code is{' '}
          <span className="font-mono font-bold bg-white px-2 py-0.5 rounded border border-emerald-200">
            {regCode}
          </span>
        </p>
        <button
          type="button"
          onClick={() => {
            setRegCode('');
            setAttendeeName('');
            setAttendeeEmail('');
            setExtraAnswers({});
          }}
          className="mt-4 text-xs font-semibold text-emerald-800 underline"
        >
          Register another attendee
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-slate-700">Full Name *</label>
        <input
          type="text"
          required
          value={attendeeName}
          onChange={(e) => setAttendeeName(e.target.value)}
          placeholder="Aarav Sharma"
          className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Email Address *</label>
        <input
          type="email"
          required
          value={attendeeEmail}
          onChange={(e) => setAttendeeEmail(e.target.value)}
          placeholder="aarav@example.com"
          className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900"
        />
      </div>

      {tickets.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-slate-700">Ticket Category *</label>
          <select
            value={ticketCategoryId}
            onChange={(e) => setTicketCategoryId(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 bg-white"
          >
            {tickets.map((ticket) => (
              <option key={ticket.id} value={ticket.id}>
                {ticket.name}
                {typeof ticket.price === 'number' && ticket.price > 0
                  ? ` — ₹${ticket.price}`
                  : ' — Free'}
              </option>
            ))}
          </select>
        </div>
      )}

      {customFields.map((field) => (
        <div key={field.name}>
          <label className="block text-sm font-medium text-slate-700">
            {field.label} {field.required ? '*' : ''}
          </label>
          <input
            type={field.type || 'text'}
            required={Boolean(field.required)}
            value={extraAnswers[field.name] ?? ''}
            onChange={(e) =>
              setExtraAnswers((prev) => ({ ...prev, [field.name]: e.target.value }))
            }
            className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900"
          />
        </div>
      ))}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        {loading ? 'Submitting Registration...' : 'Complete Registration'}
      </button>
    </form>
  );
}