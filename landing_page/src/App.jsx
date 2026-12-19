import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ErrorBoundary from './components/ErrorBoundary';
import Layout from './components/Layout';

const Home = lazy(() => import('./pages/Home'));
const AppRedirect = lazy(() => import('./pages/AppRedirect'));
const LiveTournament = lazy(() => import('./pages/LiveTournament'));
const Features = lazy(() => import('./pages/Features'));
const Tools = lazy(() => import('./pages/Tools'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const Legal = lazy(() => import('./pages/Legal'));
const NotFound = lazy(() => import('./pages/NotFound'));

function RouteLoader() {
  return (
    <div className="p-16 text-center text-slate-500 text-sm font-medium animate-pulse">
      Loading page...
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <Suspense fallback={<RouteLoader />}>
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="create" element={<AppRedirect label="SportIQ Organizer App" />} />
                <Route path="tournament" element={<LiveTournament />} />
                <Route path="t/:id" element={<LiveTournament />} />
                <Route path="features" element={<Features />} />
                <Route path="features/:slug" element={<Features />} />
                <Route path="tools" element={<Tools />} />
                <Route path="tools/:slug" element={<Tools />} />
                <Route path="about" element={<About />} />
                <Route path="contact" element={<Contact />} />
                <Route path="privacy" element={<Legal type="privacy" />} />
                <Route path="terms" element={<Legal type="terms" />} />
                <Route path="signin" element={<AppRedirect label="Organizer Sign In" />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </Suspense>
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
