import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { db } from '@/prisma/db';

export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const body = await req.json();

    const attendeeName = String(body.attendeeName || body.answers?.name || '').trim();
    const attendeeEmail = String(body.attendeeEmail || body.answers?.email || '')
      .trim()
      .toLowerCase();
    const ticketCategoryId = body.ticketCategoryId ? String(body.ticketCategoryId) : undefined;
    const answersObj =
      body.answers && typeof body.answers === 'object'
        ? { ...body.answers, name: attendeeName, email: attendeeEmail }
        : { name: attendeeName, email: attendeeEmail };

    if (!attendeeName || !attendeeEmail) {
      return NextResponse.json(
        { error: 'Full name and email address are required.' },
        { status: 400 }
      );
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const event = await (db as any).orm.Event.where({ slug }).first();
    if (!event) {
      return NextResponse.json({ error: 'Event not found.' }, { status: 404 });
    }

    if (event.status !== 'published') {
      return NextResponse.json(
        { error: 'Registrations are closed for this event.' },
        { status: 400 }
      );
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const existingRegs = await (db as any).orm.Registration.where({ eventId: event.id }).all();
    const regsList = Array.isArray(existingRegs) ? existingRegs : [];

    if (regsList.length >= Number(event.maxRegistrations || 0)) {
      return NextResponse.json(
        { error: 'This event has reached maximum capacity.' },
        { status: 400 }
      );
    }

    const alreadyRegistered = regsList.some((r) => {
      try {
        const parsed = typeof r.answers === 'string' ? JSON.parse(r.answers) : r.answers;
        return String(parsed?.email || r.attendeeEmail || '').toLowerCase() === attendeeEmail;
      } catch {
        return String(r.attendeeEmail || '').toLowerCase() === attendeeEmail;
      }
    });

    if (alreadyRegistered) {
      return NextResponse.json(
        { error: 'This email is already registered for this event.' },
        { status: 409 }
      );
    }

    let resolvedTicketId = ticketCategoryId;

    if (!resolvedTicketId) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const eventTickets = await (db as any).orm.TicketCategory.where({ eventId: event.id }).all();
      if (Array.isArray(eventTickets) && eventTickets.length > 0) {
        resolvedTicketId = eventTickets[0].id;
      } else {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const anyTickets = await (db as any).orm.TicketCategory.all();
        if (Array.isArray(anyTickets) && anyTickets.length > 0) {
          resolvedTicketId = anyTickets[0].id;
        } else {
          const fallbackTicketId = crypto.randomUUID();
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          await (db as any).orm.TicketCategory.create({
            id: fallbackTicketId,
            eventId: event.id,
            name: 'General Admission',
            capacity: Number(event.maxRegistrations || 100),
          });
          resolvedTicketId = fallbackTicketId;
        }
      }
    }

    const id = crypto.randomUUID();
    const regCode = `REG-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const now = new Date();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (db as any).orm.Registration.create({
      id,
      eventId: event.id,
      ticketCategoryId: resolvedTicketId,
      regCode,
      answers: JSON.stringify(answersObj),
      createdAt: now,
    });

    return NextResponse.json({ id, regCode }, { status: 201 });
  } catch (err) {
    console.error('Registration error:', err);
    const message = err instanceof Error ? err.message : 'Failed to submit registration.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}