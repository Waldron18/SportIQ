import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { ORGANIZER_URL } from '../config/appUrl';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { user, authLoading, signOutUser } = useAuth();
  const userLabel = user?.displayName || user?.email || user?.phoneNumber;

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Navigation Header */}
      <header className="glass-nav sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/25 group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-2xl">sports_volleyball</span>
              </div>
              <span className="font-extrabold text-2xl tracking-tight text-slate-900">SportIQ</span>
            </Link>
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
              <Link to="/" className={`hover:text-blue-600 transition-colors ${isActive('/') ? 'text-blue-600 font-semibold' : ''}`}>Home</Link>
              <Link to="/features" className={`hover:text-blue-600 transition-colors ${isActive('/features') ? 'text-blue-600 font-semibold' : ''}`}>Features</Link>
              <Link to="/tools" className={`hover:text-blue-600 transition-colors ${isActive('/tools') ? 'text-blue-600 font-semibold' : ''}`}>Free Tools</Link>
              <Link to="/about" className={`hover:text-blue-600 transition-colors ${isActive('/about') ? 'text-blue-600 font-semibold' : ''}`}>About</Link>
              <Link to="/contact" className={`hover:text-blue-600 transition-colors ${isActive('/contact') ? 'text-blue-600 font-semibold' : ''}`}>Contact</Link>
            </nav>
          </div>
          <div className="hidden sm:flex items-center gap-3">
            {!authLoading && (
              user ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-600 max-w-[140px] truncate px-2.5 py-1.5 rounded-lg bg-slate-100">
                    {userLabel}
                  </span>
                  <button
                    type="button"
                    onClick={signOutUser}
                    className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <a
                  href={ORGANIZER_URL}
                  className="px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors"
                >
                  Organizer Sign In
                </a>
              )
            )}
            <a href={ORGANIZER_URL} className="px-4 py-2 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 transition-all flex items-center gap-1.5">
              <span className="material-symbols-outlined text-sm">add_circle</span> Create Tournament
            </a>
          </div>
          {/* Mobile menu button */}
          <button 
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 focus:outline-none cursor-pointer" 
          >
            <span className="material-symbols-outlined text-2xl">{mobileMenuOpen ? 'close' : 'menu'}</span>
          </button>
        </div>
        
        {/* Mobile dropdown menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-100 bg-white px-4 py-3 space-y-2 shadow-lg absolute w-full">
            <Link to="/" onClick={() => setMobileMenuOpen(false)} className={`block px-3 py-2 rounded-lg text-base font-medium ${isActive('/') ? 'text-blue-600 bg-blue-50' : 'text-slate-700 hover:bg-slate-50'}`}>Home</Link>
            <Link to="/features" onClick={() => setMobileMenuOpen(false)} className={`block px-3 py-2 rounded-lg text-base font-medium ${isActive('/features') ? 'text-blue-600 bg-blue-50' : 'text-slate-700 hover:bg-slate-50'}`}>Features</Link>
            <Link to="/tools" onClick={() => setMobileMenuOpen(false)} className={`block px-3 py-2 rounded-lg text-base font-medium ${isActive('/tools') ? 'text-blue-600 bg-blue-50' : 'text-slate-700 hover:bg-slate-50'}`}>Free Tools</Link>
            <Link to="/about" onClick={() => setMobileMenuOpen(false)} className={`block px-3 py-2 rounded-lg text-base font-medium ${isActive('/about') ? 'text-blue-600 bg-blue-50' : 'text-slate-700 hover:bg-slate-50'}`}>About</Link>
            <Link to="/contact" onClick={() => setMobileMenuOpen(false)} className={`block px-3 py-2 rounded-lg text-base font-medium ${isActive('/contact') ? 'text-blue-600 bg-blue-50' : 'text-slate-700 hover:bg-slate-50'}`}>Contact</Link>
            {!authLoading && (
              user ? (
                <button
                  type="button"
                  onClick={() => {
                    signOutUser();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Sign Out ({userLabel})
                </button>
              ) : (
                <a
                  href={ORGANIZER_URL}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-base font-medium text-blue-700 hover:bg-blue-50"
                >
                  Organizer Sign In
                </a>
              )
            )}
            <a href={ORGANIZER_URL} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-semibold text-white bg-blue-600 mt-4">+ Create Tournament</a>
          </div>
        )}
      </header>
    </>
  );
}
