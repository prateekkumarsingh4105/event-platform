import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { db } from '@/prisma/db';
import { getCurrentOrg } from '@/lib/auth';

function toSlug(input: string): string {
  const base = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const suffix = crypto.randomBytes(2).toString('hex');
  return `${base || 'event'}-${suffix}`;
}

export async function POST(req: Request) {
  try {
    const org = await getCurrentOrg();
    if (!org) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const title = String(body.title || '').trim();
    const category = String(body.category || 'General').trim();
    const description = String(body.description || '').trim();
    const date = String(body.date || '').trim();
    const startTime = String(body.startTime || '10:00').trim();
    const endTime = String(body.endTime || '12:00').trim();
    const mode = String(body.mode || 'offline').trim();
    const venue = String(body.venue || '').trim();
    const contactInfo = String(body.contactInfo || org.email || '').trim();
    const organizerDetails = String(body.organizerDetails || org.name || '').trim();
    const maxRegistrations = Number(body.maxRegistrations) > 0 ? Number(body.maxRegistrations) : 100;
    const status = body.status === 'draft' ? 'draft' : 'published';

    if (!title || !description || !date || !venue) {
      return NextResponse.json(
        { error: 'Title, description, date, and venue are required.' },
        { status: 400 }
      );
    }

    const id = crypto.randomUUID();
    const slug = toSlug(body.slug ? String(body.slug) : title);
    const now = new Date();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (db as any).orm.Event.create({
      id,
      orgId: org.id,
      title,
      slug,
      category,
      description,
      date,
      startTime,
      endTime,
      mode,
      venue,
      contactInfo,
      organizerDetails,
      maxRegistrations,
      status,
      formFields: JSON.stringify([
        { name: 'name', label: 'Full Name', type: 'text', required: true },
        { name: 'email', label: 'Email Address', type: 'email', required: true },
        { name: 'phone', label: 'Phone Number', type: 'tel', required: false },
      ]),
      pageConfig: JSON.stringify({ accent: 'indigo' }),
      updatedAt: now,
    });

    return NextResponse.json({ id, slug }, { status: 201 });
  } catch (err) {
    console.error('Create event error:', err);
    return NextResponse.json({ error: 'Failed to create event.' }, { status: 500 });
  }
}