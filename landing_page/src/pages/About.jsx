import { usePageMeta } from '../hooks/usePageMeta';
import { Link } from 'react-router-dom';

export default function About() {
  usePageMeta({ title: 'About', description: 'Why SportIQ exists: free, simple tournament software for schools, colleges, clubs and community sports organizers.' });
  return (
    <section className="py-12 lg:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-6">
          <Link to="/" className="hover:text-blue-600 transition-colors">Home</Link>
          <span className="material-symbols-outlined text-sm">chevron_right</span>
          <span className="text-slate-900 font-semibold">About</span>
        </nav>

        <div className="mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold mb-4">
            <span className="material-symbols-outlined text-base">info</span>
            Our Mission &amp; Story
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight mb-6">
            Building tools for grassroots sports organizers
          </h1>
          <p className="text-lg text-slate-600 leading-relaxed max-w-2xl">
            Running a local tournament shouldn&apos;t require three broken spreadsheets, an unruly WhatsApp group, and printed sheets taped to a fence.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/80 shadow-sm mb-12 space-y-6 text-slate-600 leading-relaxed text-base">
          <h2 className="text-2xl font-bold text-slate-900">Why SportIQ exists</h2>
          <p>
            SportIQ started from a simple reality: running a local sports tournament usually means a spreadsheet for fixtures, a WhatsApp group for the draw, and a printed sheet at the ground for the bracket. Three separate tools that fall out of sync as soon as a rain delay hits or a team drops out.
          </p>
          <p>
            SportIQ replaces all three with one intuitive app: pick a format, run the live draw in front of captains, auto-generate fixtures without clashes, and share a single real-time link. Every player, coach, and fan stays up to date without installing anything or logging in.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-14">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center">
            <div className="text-3xl sm:text-4xl font-black text-blue-600 mb-1">3,000+</div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tournaments Hosted</div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center">
            <div className="text-3xl sm:text-4xl font-black text-blue-600 mb-1">45,000+</div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Matches Scheduled</div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center">
            <div className="text-3xl sm:text-4xl font-black text-blue-600 mb-1">100%</div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Free to Organize</div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center">
            <div className="text-3xl sm:text-4xl font-black text-blue-600 mb-1">Zero</div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Player Signups Needed</div>
          </div>
        </div>

        <div className="rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl shadow-blue-500/10">
          <div>
            <h3 className="text-2xl font-bold mb-2">Organizing your next tournament?</h3>
            <p className="text-blue-100 text-sm max-w-md">Get in touch with us for support, feature requests, or custom tournament configurations.</p>
          </div>
          <Link to="/contact" className="px-6 py-3 rounded-xl bg-white text-blue-700 font-bold text-sm hover:bg-blue-50 transition-all shadow-md shrink-0">
            Contact Team
          </Link>
        </div>
      </div>
    </section>
  );
}
