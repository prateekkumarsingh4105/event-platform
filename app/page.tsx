import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center space-y-6">
        <div className="space-y-2">
          <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wide uppercase rounded-full bg-indigo-50 text-indigo-600">
            Event Platform
          </span>
          <h1 className="text-2xl font-bold text-slate-900">
            Manage Events & Registrations
          </h1>
          <p className="text-sm text-slate-600">
            Create events, share public registration links, and track attendees in real time.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <Link
            href="/dashboard"
            className="w-full py-2.5 px-4 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition"
          >
            Go to Dashboard
          </Link>
          <Link
            href="/login"
            className="w-full py-2.5 px-4 rounded-lg border border-slate-300 text-slate-800 font-medium hover:bg-slate-100 transition"
          >
            Organizer Login
          </Link>
          <Link
            href="/signup"
            className="text-sm text-indigo-600 hover:underline pt-1"
          >
            New organizer? Create an account
          </Link>
        </div>
      </div>
    </main>
  );
}