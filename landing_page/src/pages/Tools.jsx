import { usePageMeta } from '../hooks/usePageMeta';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import NotFound from './NotFound';

const TOOLS_LIST = [
  {
    slug: 'coin-toss',
    title: 'Virtual Coin Toss',
    summary: 'A fair virtual coin flip with toss history for match starts in any sport.',
    icon: 'monetization_on',
    accent: 'bg-amber-500 shadow-amber-500/20',
    linkText: 'text-amber-600',
    cta: 'Flip the Coin',
  },
  {
    slug: 'picker-wheel',
    title: 'Spinning Picker Wheel',
    summary: 'Enter team or player names and pick a random winner transparently in front of captains.',
    icon: 'donut_large',
    accent: 'bg-blue-600 shadow-blue-500/20',
    linkText: 'text-blue-600',
    cta: 'Open Picker',
  },
  {
    slug: 'team-generator',
    title: 'Random Team Generator',
    summary: 'Paste your player roster, choose how many teams you need, and split into balanced squads.',
    icon: 'group_add',
    accent: 'bg-emerald-600 shadow-emerald-500/20',
    linkText: 'text-emerald-600',
    cta: 'Split Teams',
  },
  {
    slug: 'budget-calculator',
    title: 'Tournament Budget Planner',
    summary: 'Plan entry fees and sponsorship income against ground, umpire, and prize costs.',
    icon: 'calculate',
    accent: 'bg-indigo-600 shadow-indigo-500/20',
    linkText: 'text-indigo-600',
    cta: 'Plan Budget',
  },
];

function CoinTossTool() {
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);

  const flip = () => {
    const next = Math.random() < 0.5 ? 'Heads' : 'Tails';
    setResult(next);
    setHistory((prev) => [next, ...prev].slice(0, 8));
  };

  return (
    <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-6 text-center">
      <div className="w-28 h-28 mx-auto rounded-full bg-amber-50 border-4 border-amber-400 flex items-center justify-center text-2xl font-black text-amber-700 shadow-inner">
        {result || '?'}
      </div>
      <button
        type="button"
        onClick={flip}
        className="px-8 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
      >
        Flip Coin
      </button>
      {history.length > 0 && (
        <div className="pt-4 border-t border-slate-100">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Recent Tosses</div>
          <div className="flex flex-wrap justify-center gap-2">
            {history.map((item, idx) => (
              <span key={`${item}-${idx}`} className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                {item}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function PickerWheelTool() {
  const [input, setInput] = useState('Thunder Strikers\nPune Titans\nDeccan Warriors\nFalcon Kings');
  const [winner, setWinner] = useState(null);

  const pickRandom = () => {
    const entries = input.split('\n').map((s) => s.trim()).filter(Boolean);
    if (entries.length === 0) {
      setWinner('Please enter at least one item.');
      return;
    }
    const chosen = entries[Math.floor(Math.random() * entries.length)];
    setWinner(chosen);
  };

  return (
    <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-5">
      <div>
        <label htmlFor="picker-entries" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
          Entries (one per line)
        </label>
        <textarea
          id="picker-entries"
          rows={5}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <button
        type="button"
        onClick={pickRandom}
        className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
      >
        Pick Random Winner
      </button>
      {winner && (
        <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-blue-900 font-bold text-center">
          Selected: {winner}
        </div>
      )}
    </div>
  );
}

function TeamGeneratorTool() {
  const [playersText, setPlayersText] = useState('Aarav\nDiya\nRohan\nSneha\nKabir\nMeera\nVikram\nAnanya');
  const [teamCount, setTeamCount] = useState(2);
  const [teams, setTeams] = useState([]);

  const generateTeams = () => {
    const list = playersText.split('\n').map((p) => p.trim()).filter(Boolean);
    const shuffled = [...list].sort(() => Math.random() - 0.5);
    const count = Math.max(2, Math.min(8, Number(teamCount) || 2));
    const buckets = Array.from({ length: count }, () => []);
    shuffled.forEach((player, idx) => {
      buckets[idx % count].push(player);
    });
    setTeams(buckets);
  };

  return (
    <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2">
          <label htmlFor="players-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
            Players (one per line)
          </label>
          <textarea
            id="players-input"
            rows={5}
            value={playersText}
            onChange={(e) => setPlayersText(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div>
          <label htmlFor="team-count" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
            Number of Teams
          </label>
          <input
            id="team-count"
            type="number"
            min={2}
            max={8}
            value={teamCount}
            onChange={(e) => setTeamCount(Number(e.target.value))}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="button"
            onClick={generateTeams}
            className="w-full mt-4 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
          >
            Generate Teams
          </button>
        </div>
      </div>

      {teams.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {teams.map((members, idx) => (
            <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <h3 className="font-bold text-slate-900 text-sm mb-2">Team {idx + 1}</h3>
              <ul className="space-y-1 text-sm text-slate-600">
                {members.map((member, mIdx) => (
                  <li key={`${member}-${mIdx}`}>• {member}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function BudgetCalculatorTool() {
  const [teams, setTeams] = useState(16);
  const [entryFee, setEntryFee] = useState(1500);
  const [sponsors, setSponsors] = useState(10000);
  const [groundCost, setGroundCost] = useState(8000);
  const [prizePool, setPrizePool] = useState(20000);
  const [otherCosts, setOtherCosts] = useState(4000);

  const totalIncome = teams * entryFee + sponsors;
  const totalExpenses = groundCost + prizePool + otherCosts;
  const netBalance = totalIncome - totalExpenses;

  return (
    <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Teams</label>
          <input type="number" min={0} value={teams} onChange={(e) => setTeams(Number(e.target.value) || 0)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Entry Fee (₹)</label>
          <input type="number" min={0} value={entryFee} onChange={(e) => setEntryFee(Number(e.target.value) || 0)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Sponsorships (₹)</label>
          <input type="number" min={0} value={sponsors} onChange={(e) => setSponsors(Number(e.target.value) || 0)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Ground & Officials (₹)</label>
          <input type="number" min={0} value={groundCost} onChange={(e) => setGroundCost(Number(e.target.value) || 0)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Prize Pool (₹)</label>
          <input type="number" min={0} value={prizePool} onChange={(e) => setPrizePool(Number(e.target.value) || 0)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Equipment & Misc (₹)</label>
          <input type="number" min={0} value={otherCosts} onChange={(e) => setOtherCosts(Number(e.target.value) || 0)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
          <div className="text-xs font-semibold text-slate-500">Total Income</div>
          <div className="text-xl font-black text-slate-900">₹{totalIncome.toLocaleString('en-IN')}</div>
        </div>
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
          <div className="text-xs font-semibold text-slate-500">Total Expenses</div>
          <div className="text-xl font-black text-slate-900">₹{totalExpenses.toLocaleString('en-IN')}</div>
        </div>
        <div className={`p-4 rounded-2xl border ${netBalance >= 0 ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'}`}>
          <div className="text-xs font-semibold text-slate-600">Net Balance</div>
          <div className={`text-xl font-black ${netBalance >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
            ₹{netBalance.toLocaleString('en-IN')}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Tools() {
  const { slug } = useParams();
  const current = slug ? TOOLS_LIST.find((t) => t.slug === slug) : null;
  usePageMeta(
    current
      ? { title: current.title, description: current.summary }
      : { title: 'Free Sports Tools', description: 'Free coin toss, picker wheel, random team generator and tournament budget calculator.' }
  );

  if (slug) {
    const tool = TOOLS_LIST.find((t) => t.slug === slug);
    if (!tool) {
      return <NotFound />;
    }

    return (
      <section className="py-12 lg:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <nav className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Link to="/" className="hover:text-blue-600 transition-colors">Home</Link>
            <span className="material-symbols-outlined text-sm">chevron_right</span>
            <Link to="/tools" className="hover:text-blue-600 transition-colors">Free Tools</Link>
            <span className="material-symbols-outlined text-sm">chevron_right</span>
            <span className="text-slate-900 font-semibold">{tool.title}</span>
          </nav>

          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-2">{tool.title}</h1>
            <p className="text-slate-600 text-sm sm:text-base">{tool.summary}</p>
          </div>

          {slug === 'coin-toss' && <CoinTossTool />}
          {slug === 'picker-wheel' && <PickerWheelTool />}
          {slug === 'team-generator' && <TeamGeneratorTool />}
          {slug === 'budget-calculator' && <BudgetCalculatorTool />}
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
          <span className="text-slate-900 font-semibold">Free Tools</span>
        </nav>

        <div className="max-w-3xl mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold mb-4">
            <span className="material-symbols-outlined text-base">build_circle</span>
            Zero Sign-Up Required
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
            Free tools for match day &amp; tournament organizers
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            No sign-up, no app install needed. Run these directly on your phone or laptop at the ground.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
          {TOOLS_LIST.map((tool) => (
            <Link
              key={tool.slug}
              to={`/tools/${tool.slug}`}
              className="bg-white rounded-3xl p-8 border border-slate-200 hover:shadow-lg hover:-translate-y-0.5 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className={`w-14 h-14 rounded-2xl ${tool.accent} text-white flex items-center justify-center mb-6 shadow-md group-hover:scale-110 transition-transform`}>
                  <span className="material-symbols-outlined text-3xl">{tool.icon}</span>
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors">
                  {tool.title}
                </h2>
                <p className="text-slate-600 text-sm leading-relaxed mb-6">{tool.summary}</p>
              </div>
              <div className={`flex items-center gap-2 text-sm font-bold ${tool.linkText}`}>
                <span>{tool.cta}</span>
                <span className="material-symbols-outlined text-base group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
