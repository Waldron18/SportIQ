import { usePageMeta } from '../hooks/usePageMeta';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ORGANIZER_URL } from '../config/appUrl';

export default function AppRedirect({ label = 'SportIQ Organizer App' }) {
  usePageMeta({ title: label, noindex: true });
  useEffect(() => {
    window.location.replace(ORGANIZER_URL);
  }, []);

  return (
    <section className="flex-grow flex items-center justify-center py-20 px-4">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-slate-200 shadow-sm text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
          <span className="material-symbols-outlined text-3xl">open_in_new</span>
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900">Opening {label}</h1>
        <p className="text-sm text-slate-600">
          Redirecting you to the SportIQ Organizer App at{' '}
          <span className="font-mono text-xs break-all text-slate-800">{ORGANIZER_URL}</span>.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <a
            href={ORGANIZER_URL}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-md shadow-blue-500/20"
          >
            Continue to App
          </a>
          <Link
            to="/"
            className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-sm font-semibold"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </section>
  );
}
