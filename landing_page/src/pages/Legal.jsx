import { usePageMeta } from '../hooks/usePageMeta';
import { Link } from 'react-router-dom';

export default function Legal({ type = 'privacy' }) {
  usePageMeta({ title: type === 'terms' ? 'Terms of Service' : 'Privacy Policy' });
  const isPrivacy = type === 'privacy';
  const title = isPrivacy ? 'Privacy Policy' : 'Terms of Service';

  return (
    <section className="py-12 lg:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-6">
          <Link to="/" className="hover:text-blue-600 transition-colors">Home</Link>
          <span className="material-symbols-outlined text-sm">chevron_right</span>
          <span className="text-slate-900 font-semibold">{title}</span>
        </nav>

        <div className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-2">{title}</h1>
          <p className="text-sm text-slate-500 font-medium">Last updated: July 4, 2026</p>
        </div>

        {isPrivacy ? (
          <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 shadow-sm space-y-8 text-slate-600 leading-relaxed text-sm">
            <p>
              This policy explains what SportIQ collects when you use the app or this website, and how it is used across sportiq.in and its subdomains.
            </p>
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">1. Information We Collect</h2>
              <p>
                When you organize a tournament, we store the tournament details you enter — event title, organizer, sport, dates, venues, teams, and scores. Visitors accessing shared public links do not need to log in or create an account.
              </p>
            </section>
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">2. How We Use Information</h2>
              <p>
                We use this information solely to render brackets, live points tables, draws, and tournament schedules. We never sell or rent your data to third parties.
              </p>
            </section>
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">3. Public Tournament Links</h2>
              <p>
                Shared tournament pages are viewable by anyone with the link. Avoid entering sensitive personal details in public tournament fields.
              </p>
            </section>
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">4. Contact</h2>
              <p>
                For deletion requests or privacy questions, email{' '}
                <a href="mailto:waldronrodrigueswork@gmail.com" className="text-blue-600 font-semibold underline">waldronrodrigueswork@gmail.com</a>.
              </p>
            </section>
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 shadow-sm space-y-8 text-slate-600 leading-relaxed text-sm">
            <p>
              By using SportIQ or sportiq.in, you agree to these terms. If you organize an event on behalf of a club, school, or organization, you confirm you have authority to do so.
            </p>
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">1. Organizer Content</h2>
              <p>
                You retain ownership of the tournament data you enter and are responsible for its accuracy. Sharing a tournament link grants SportIQ permission to display that data to visitors accessing the link.
              </p>
            </section>
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">2. Acceptable Use</h2>
              <p>
                SportIQ is built for legitimate sporting events and community games. You agree not to use the platform for illegal betting, harassment, or abusive content.
              </p>
            </section>
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">3. Availability</h2>
              <p>
                SportIQ is provided &quot;as is&quot; and &quot;as available&quot; while we continuously roll out improvements and stability updates.
              </p>
            </section>
          </div>
        )}
      </div>
    </section>
  );
}
