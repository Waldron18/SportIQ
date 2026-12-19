import { usePageMeta } from '../hooks/usePageMeta';
import { Link, useParams } from 'react-router-dom';
import { ORGANIZER_URL } from '../config/appUrl';
import NotFound from './NotFound';

const FEATURES = [
  {
    slug: 'knockout',
    title: 'Knockout & Double Knockout',
    summary: 'Single-elimination or double-elimination brackets generated and updated automatically as match results are entered.',
    icon: 'account_tree',
    accent: 'bg-blue-600 shadow-blue-500/20',
    linkText: 'text-blue-600',
    details: [
      'Automatic power-of-two seeding and bye placement for any team count (4 to 64+ teams).',
      'Instant winner progression into Quarter-Finals, Semi-Finals, and Grand Final.',
      'Optional third-place playoff and live public bracket sharing.',
    ],
  },
  {
    slug: 'groups',
    title: 'Group Stage + Points Table',
    summary: 'Round-robin groups with auto-calculated standings, goal differences, Cricket NRR, and qualification into knockout brackets.',
    icon: 'table_rows',
    accent: 'bg-emerald-600 shadow-emerald-500/20',
    linkText: 'text-emerald-600',
    details: [
      'Automatic Played, Won, Lost, Draw, Points, and Goal/Net Run Rate calculations.',
      'Configurable tiebreakers and top-N team qualification per group.',
      'Real-time table updates immediately as match scores are recorded.',
    ],
  },
  {
    slug: 'draws',
    title: 'Live Team Draw',
    summary: 'Spin teams into bracket slots live in front of team captains, or assign seeds manually with complete transparent history.',
    icon: 'casino',
    accent: 'bg-amber-500 shadow-amber-500/20',
    linkText: 'text-amber-600',
    details: [
      'Transparent randomized group and bracket draw with full audit trail.',
      'Manual seeding support for seeded schools, clubs, or defending champions.',
      'Pair seamlessly with the free Spinning Picker Wheel tool at captain briefings.',
    ],
  },
  {
    slug: 'scheduler',
    title: 'Auto & Manual Scheduler',
    summary: 'Generate entire match schedules in one click with zero back-to-back team clashes, or assign grounds and times manually.',
    icon: 'calendar_month',
    accent: 'bg-indigo-600 shadow-indigo-500/20',
    linkText: 'text-indigo-600',
    details: [
      'Multi-ground / multi-court slot balancing so teams get adequate rest between games.',
      'One-click fixture generation for round-robin and knockout rounds.',
      'Live schedule adjustments when weather or venue delays occur.',
    ],
  },
  {
    slug: 'share',
    title: 'Live QR & Public Sharing',
    summary: 'One public tournament URL and WhatsApp share link so players, coaches, and spectators follow scores in real time.',
    icon: 'qr_code_2',
    accent: 'bg-teal-600 shadow-teal-500/20',
    linkText: 'text-teal-600',
    details: [
      'Zero app downloads or player logins required to view fixtures and standings.',
      'Instant WhatsApp share formatting for team captains and school groups.',
      'Dedicated live microsite link generated automatically on tournament publish.',
    ],
  },
];

export default function Features() {
  const { slug } = useParams();
  const current = slug ? FEATURES.find((item) => item.slug === slug) : null;
  usePageMeta(
    current
      ? { title: current.title, description: current.summary }
      : { title: 'Features', description: 'Knockout and group-stage brackets, live team draws, fixture scheduling and real-time share links for any sport.' }
  );

  if (slug) {
    const feature = FEATURES.find((item) => item.slug === slug);
    if (!feature) {
      return <NotFound />;
    }

    return (
      <section className="py-12 lg:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-6">
            <Link to="/" className="hover:text-blue-600 transition-colors">Home</Link>
            <span className="material-symbols-outlined text-sm">chevron_right</span>
            <Link to="/features" className="hover:text-blue-600 transition-colors">Features</Link>
            <span className="material-symbols-outlined text-sm">chevron_right</span>
            <span className="text-slate-900 font-semibold">{feature.title}</span>
          </nav>

          <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-sm space-y-6">
            <div className={`w-14 h-14 rounded-2xl ${feature.accent} text-white flex items-center justify-center shadow-md`}>
              <span className="material-symbols-outlined text-3xl">{feature.icon}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              {feature.title}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">{feature.summary}</p>

            <ul className="space-y-3 pt-2">
              {feature.details.map((detail) => (
                <li key={detail} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <span className="material-symbols-outlined text-blue-600 text-lg shrink-0">check_circle</span>
                  <span>{detail}</span>
                </li>
              ))}
            </ul>

            <div className="pt-4 flex flex-wrap gap-3">
              <a
                href={ORGANIZER_URL}
                className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all"
              >
                Create a Tournament
              </a>
              <Link
                to="/features"
                className="px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm transition-all"
              >
                All Features
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-6">
          <Link to="/" className="hover:text-blue-600 transition-colors">Home</Link>
          <span className="material-symbols-outlined text-sm">chevron_right</span>
          <span className="text-slate-900 font-semibold">Features</span>
        </nav>

        <div className="max-w-3xl mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold mb-4">
            <span className="material-symbols-outlined text-base">dashboard_customize</span>
            Complete Tournament Toolkit
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
            Everything SportIQ can run for your tournament
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            Formats, live draws, fixture scheduling, and instant sharing are all live and free. Built from the ground up for grassroots sports organizers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {FEATURES.map((feature) => (
            <Link
              key={feature.slug}
              to={`/features/${feature.slug}`}
              className="bg-white rounded-3xl p-8 border border-slate-200 hover:shadow-lg hover:-translate-y-0.5 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className={`w-12 h-12 rounded-2xl ${feature.accent} text-white flex items-center justify-center mb-6 shadow-md group-hover:scale-110 transition-transform`}>
                  <span className="material-symbols-outlined text-2xl">{feature.icon}</span>
                </div>
                <h2 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-blue-600 transition-colors">
                  {feature.title}
                </h2>
                <p className="text-slate-600 text-sm leading-relaxed mb-6">{feature.summary}</p>
              </div>
              <div className={`flex items-center gap-2 text-sm font-bold ${feature.linkText}`}>
                <span>Learn more</span>
                <span className="material-symbols-outlined text-base group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
