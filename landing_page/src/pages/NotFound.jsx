import { usePageMeta } from '../hooks/usePageMeta';
import { Link } from 'react-router-dom';

export default function NotFound() {
  usePageMeta({ title: 'Page Not Found', noindex: true });
  return (
    <section className="flex-grow flex items-center justify-center py-20 px-4">
      <div className="max-w-lg w-full text-center bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-sm">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-5">
          <span className="material-symbols-outlined text-4xl">sports_score</span>
        </div>
        <span className="text-xs font-bold uppercase tracking-widest text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
          404 • Page Not Found
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-4 mb-2">Out of Bounds!</h1>
        <p className="text-slate-600 text-sm leading-relaxed mb-8">
          We couldn&apos;t find the page or match bracket you were looking for. It may have moved or the link may be outdated.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-md shadow-blue-500/20 transition-all"
          >
            <span className="material-symbols-outlined text-lg">home</span>
            Back to Home
          </Link>
          <Link
            to="/tools"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-sm font-semibold transition-all"
          >
            <span className="material-symbols-outlined text-lg">construction</span>
            Explore Free Tools
          </Link>
        </div>
      </div>
    </section>
  );
}
