import { usePageMeta } from '../hooks/usePageMeta';
import { useState, useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { addDoc, collection, doc, onSnapshot, orderBy, query, serverTimestamp, where } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase';
import { useAuth } from '../context/useAuth';
import AuthPanel from '../components/AuthPanel';

function parseLocalDate(dateStr) {
  if (!dateStr) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr).trim());
  if (match) {
    const [, y, m, d] = match;
    return new Date(Number(y), Number(m) - 1, Number(d), 9, 0, 0);
  }
  const parsed = new Date(dateStr);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function computeCountdown(dateStr, nowMs) {
  const eventDateObj = parseLocalDate(dateStr);
  if (!eventDateObj) {
    return { days: 0, hours: 0, mins: 0, secs: 0, isOpen: false };
  }
  const difference = eventDateObj.getTime() - nowMs;
  if (difference <= 0) {
    return { days: 0, hours: 0, mins: 0, secs: 0, isOpen: false };
  }
  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
    mins: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
    secs: Math.floor((difference % (1000 * 60)) / 1000),
    isOpen: true,
  };
}

export default function LiveTournament() {
  const { id: paramId } = useParams();
  const [searchParams] = useSearchParams();
  const id = paramId || searchParams.get('id');
  const { user } = useAuth();
  usePageMeta({ title: 'Live Tournament', noindex: true });

  const [retryKey, setRetryKey] = useState(0);
  const [remoteState, setRemoteState] = useState({
    key: '',
    status: 'loading',
    tournament: null,
    errorMessage: '',
  });
  const [remoteTeamsState, setRemoteTeamsState] = useState({ key: '', teams: [] });
  const [nowMs, setNowMs] = useState(() => Date.now());

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [teamForm, setTeamForm] = useState({ teamName: '', captainName: '', phone: '' });
  const [registrationNotice, setRegistrationNotice] = useState('');
  const [registrationError, setRegistrationError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  const requestKey = id ? `${id}:${retryKey}` : '';

  useEffect(() => {
    if (!id || !isFirebaseConfigured || !db) return;

    const docRef = doc(db, 'tournaments', id);
    const unsubDoc = onSnapshot(
      docRef,
      (docSnap) => {
        if (docSnap.exists()) {
          setRemoteState({
            key: requestKey,
            status: 'ready',
            tournament: docSnap.data(),
            errorMessage: '',
          });
        } else {
          setRemoteState({
            key: requestKey,
            status: 'not-found',
            tournament: null,
            errorMessage: '',
          });
        }
      },
      (error) => {
        console.error('Error listening to tournament:', error);
        setRemoteState({
          key: requestKey,
          status: 'error',
          tournament: null,
          errorMessage: error?.message || 'Unable to load tournament data.',
        });
      }
    );

    return () => unsubDoc();
  }, [id, requestKey]);

  // Team registrations hold captain phone numbers, so Firestore rules only let the tournament
  // owner list all of them; other signed-in users may list only their own registrations.
  const ownerUid = remoteState.key === requestKey ? remoteState.tournament?.ownerUid : undefined;
  const isTournamentOwner = Boolean(user && ownerUid && user.uid === ownerUid);
  const viewerUid = user?.uid;
  useEffect(() => {
    if (!id || !isFirebaseConfigured || !db || !viewerUid) return;

    const teamsCol = collection(db, 'tournaments', id, 'teams');
    const teamsQuery = isTournamentOwner
      ? query(teamsCol, orderBy('createdAt', 'asc'))
      : query(teamsCol, where('registeredByUid', '==', viewerUid)); // no orderBy: avoids a composite index
    const createdAtMs = (t) => (t.createdAt?.toMillis ? t.createdAt.toMillis() : 0);
    const unsubTeams = onSnapshot(
      teamsQuery,
      (snap) => {
        const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        items.sort((a, b) => createdAtMs(a) - createdAtMs(b));
        setRemoteTeamsState({ key: `${requestKey}:${viewerUid}`, teams: items });
      },
      (error) => {
        console.warn('Unable to load registered teams:', error);
      }
    );
    return () => unsubTeams();
  }, [id, requestKey, viewerUid, isTournamentOwner]);

  const registeredTeams = !id || !viewerUid
    ? []
    : remoteTeamsState.key === `${requestKey}:${viewerUid}`
      ? remoteTeamsState.teams
      : [];

  const status = !id
    ? 'no-id'
    : !isFirebaseConfigured || !db
      ? 'error'
      : remoteState.key === requestKey
        ? remoteState.status
        : 'loading';

  const tournament = !id
    ? null
    : remoteState.key === requestKey
      ? remoteState.tournament
      : null;

  const errorMessage =
    !isFirebaseConfigured || !db
      ? 'Firebase is not configured. Unable to load live tournament data.'
      : remoteState.key === requestKey
        ? remoteState.errorMessage
        : '';

  useEffect(() => {
    const eventDateObj = parseLocalDate(tournament?.date);
    if (!eventDateObj || eventDateObj.getTime() <= Date.now()) return;

    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, [tournament?.date]);

  const countdown = computeCountdown(tournament?.date, nowMs);
  const timeLeft = countdown;
  const isRegistrationOpen = countdown.isOpen;

  const handleTeamSubmit = async (e) => {
    e.preventDefault();
    setRegistrationNotice('');
    setRegistrationError('');

    const payload = {
      teamName: teamForm.teamName.trim(),
      captainName: teamForm.captainName.trim(),
      phone: teamForm.phone.trim(),
    };

    if (!id) {
      setRegistrationError('No tournament selected.');
      return;
    }

    if (!isFirebaseConfigured || !db) {
      setRegistrationError('Firebase is not configured.');
      return;
    }

    if (!user) {
      setRegistrationError('Please sign in with Google before registering a team.');
      return;
    }

    setIsRegistering(true);
    try {
      await addDoc(collection(db, 'tournaments', id, 'teams'), {
        ...payload,
        registeredByUid: user.uid,
        createdAt: serverTimestamp(),
      });
      setTeamForm({ teamName: '', captainName: '', phone: '' });
      setIsModalOpen(false);
      setRegistrationNotice(`Team "${payload.teamName}" registered!`);
    } catch (err) {
      console.error('Error registering team:', err);
      setRegistrationError(err?.message || 'Unable to register team.');
    } finally {
      setIsRegistering(false);
    }
  };

  if (status === 'no-id') {
    return (
      <section className="flex-grow flex items-center justify-center py-20 px-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-slate-200 shadow-sm text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <span className="material-symbols-outlined text-3xl">emoji_events</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">No Tournament Selected</h1>
          <p className="text-sm text-slate-600">
            Open a shared tournament link (<span className="font-mono">/t/&lt;id&gt;</span>) or create your own live tournament page.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Link to="/create" className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">
              Create Tournament
            </Link>
            <Link to="/" className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-sm font-semibold">
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (status === 'loading') {
    return (
      <div className="p-16 text-center text-slate-500 animate-pulse">
        Loading live tournament data...
      </div>
    );
  }

  if (status === 'not-found') {
    return (
      <section className="flex-grow flex items-center justify-center py-20 px-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-slate-200 shadow-sm text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <span className="material-symbols-outlined text-3xl">search_off</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Tournament Not Found</h1>
          <p className="text-sm text-slate-600">
            No tournament exists for ID <span className="font-mono font-semibold">{id}</span>. It may have been removed or the link is incorrect.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Link to="/create" className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">
              Create Tournament
            </Link>
            <Link to="/" className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-sm font-semibold">
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (status === 'error' || !tournament) {
    return (
      <section className="flex-grow flex items-center justify-center py-20 px-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-rose-200 shadow-sm text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <span className="material-symbols-outlined text-3xl">cloud_off</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Unable to Load Tournament</h1>
          <p className="text-sm text-slate-600">{errorMessage || 'Something went wrong while fetching tournament data.'}</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <button
              type="button"
              onClick={() => setRetryKey((k) => k + 1)}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
            >
              Retry
            </button>
            <Link to="/" className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-sm font-semibold">
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const parsedDate = parseLocalDate(tournament.date);
  const formattedDate = parsedDate
    ? parsedDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
    : tournament.date || 'Date TBD';

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText = `🏆 Check out the live scores and brackets for ${tournament.name || 'the tournament'}!\n\nFollow live here: ${currentUrl}`;
  const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;

  return (
    <div className="flex-grow">
      {/* Hero Section */}
      <section className="relative pt-12 pb-20 lg:pt-20 lg:pb-28 overflow-hidden bg-gradient-to-b from-blue-50/50 via-slate-50 to-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-8 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100/80 border border-blue-200 text-blue-800 text-xs font-bold">
                <span className="material-symbols-outlined text-base text-blue-600">sports_volleyball</span>
                {tournament.organizer} • {tournament.sport} Tournament
              </div>

              <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-[1.15]">
                {tournament.name}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                {tournament.format || 'League + Knockout Stages'} • <strong className="text-slate-900">{formattedDate}</strong> at {tournament.venue}.
              </p>

              {registrationNotice && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
                  {registrationNotice}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  disabled={!isRegistrationOpen}
                  onClick={() => setIsModalOpen(true)}
                  className={`px-8 py-4 rounded-2xl font-extrabold text-sm shadow-xl transition-all flex items-center gap-2 ${
                    isRegistrationOpen
                      ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/25 hover:-translate-y-0.5 cursor-pointer'
                      : 'bg-slate-300 text-slate-500 cursor-not-allowed shadow-none'
                  }`}
                >
                  <span className="material-symbols-outlined text-lg">{isRegistrationOpen ? 'how_to_reg' : 'block'}</span>
                  {isRegistrationOpen ? 'Register Your Team' : 'Registration Closed'}
                </button>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-6 py-4 rounded-2xl bg-[#25D366] hover:bg-[#1ebd5a] text-white font-bold text-sm shadow-xl shadow-[#25D366]/25 hover:-translate-y-0.5 transition-all flex items-center gap-2"
                >
                  <i className="fa-brands fa-whatsapp text-lg"></i> Share to WhatsApp
                </a>
              </div>
            </div>

            {/* Countdown Card */}
            <div className="lg:col-span-4">
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-lg text-center space-y-4">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                  {isRegistrationOpen ? 'Tournament Countdown' : 'Event Started / Concluded'}
                </span>

                <div className="grid grid-cols-4 gap-2 pt-2">
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                    <div className="text-2xl font-black text-slate-900 font-mono">{String(timeLeft.days).padStart(2, '0')}</div>
                    <div className="text-[10px] uppercase font-bold text-slate-400">Days</div>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                    <div className="text-2xl font-black text-slate-900 font-mono">{String(timeLeft.hours).padStart(2, '0')}</div>
                    <div className="text-[10px] uppercase font-bold text-slate-400">Hours</div>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                    <div className="text-2xl font-black text-slate-900 font-mono">{String(timeLeft.mins).padStart(2, '0')}</div>
                    <div className="text-[10px] uppercase font-bold text-slate-400">Mins</div>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                    <div className="text-2xl font-black text-blue-600 font-mono">{String(timeLeft.secs).padStart(2, '0')}</div>
                    <div className="text-[10px] uppercase font-bold text-slate-400">Secs</div>
                  </div>
                </div>

                <div className="text-[11px] text-slate-500 border-t border-slate-100 pt-3">
                  Venue: {tournament.venue}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Registered Teams / Empty State */}
      <section className="py-12 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {registeredTeams.length === 0 ? (
            <div className="text-center">
              <div className="inline-block p-4 rounded-full bg-slate-50 mb-4">
                <span className="material-symbols-outlined text-4xl text-slate-400">group_off</span>
              </div>
              <h3 className="text-xl font-bold text-slate-800">
                {isTournamentOwner ? 'No Teams Registered Yet' : 'No Registrations to Show'}
              </h3>
              <p className="text-slate-500 mt-2">
                {isTournamentOwner
                  ? 'Teams will appear here once registration begins.'
                  : viewerUid
                    ? 'Teams you register for this tournament will appear here.'
                    : 'Sign in to see the teams you have registered. Full registration lists are visible to the organizer only.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-slate-900">
                {isTournamentOwner ? 'Registered Teams' : 'Your Registered Teams'} ({registeredTeams.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {registeredTeams.map((team) => (
                  <div key={team.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <div className="font-bold text-slate-900">{team.teamName}</div>
                    <div className="text-xs text-slate-500 mt-1">Captain: {team.captainName}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Registration Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-slate-900">Register Your Team</h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => {
                  setIsModalOpen(false);
                  setRegistrationError('');
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {registrationError && (
              <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
                {registrationError}
              </div>
            )}

            {id && !user ? (
              <AuthPanel
                embedded
                title="Sign In to Register"
                subtitle="Sign in with Google, Email, or Phone OTP to register your team."
              />
            ) : (
              <form onSubmit={handleTeamSubmit} className="space-y-4">
                <div>
                  <label htmlFor="team-name" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                    Team Name
                  </label>
                  <input
                    id="team-name"
                    type="text"
                    required
                    maxLength={80}
                    value={teamForm.teamName}
                    onChange={(e) => setTeamForm({ ...teamForm, teamName: e.target.value })}
                    placeholder="e.g. Camp Strikers"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label htmlFor="captain-name" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                    Captain / Coach Name
                  </label>
                  <input
                    id="captain-name"
                    type="text"
                    required
                    maxLength={80}
                    value={teamForm.captainName}
                    onChange={(e) => setTeamForm({ ...teamForm, captainName: e.target.value })}
                    placeholder="Full name"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label htmlFor="captain-phone" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                    Contact Phone / WhatsApp
                  </label>
                  <input
                    id="captain-phone"
                    type="tel"
                    required
                    maxLength={30}
                    value={teamForm.phone}
                    onChange={(e) => setTeamForm({ ...teamForm, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isRegistering}
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
                >
                  {isRegistering ? 'Submitting...' : 'Confirm Registration'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
