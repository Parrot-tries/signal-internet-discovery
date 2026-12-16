import { AnimatePresence, MotionConfig } from 'framer-motion';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { ScrollToTop } from './components/layout/ScrollToTop';
import { LibraryProvider } from './hooks/useLibrary';
import { DiscoveryDetailPage } from './pages/DiscoveryDetailPage';
import { ExplorePage } from './pages/ExplorePage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { SavedPage } from './pages/SavedPage';
import { SubmitPage } from './pages/SubmitPage';

// Vite sets BASE_URL from the build base: `/` locally and `/signal-internet-discovery/` for GitHub Pages.
const basename = import.meta.env.BASE_URL.replace(/\/+$/, '') || '/';

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<HomePage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/discoveries/:slug" element={<DiscoveryDetailPage />} />
        <Route path="/saved" element={<SavedPage />} />
        <Route path="/submit" element={<SubmitPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={basename}>
      <LibraryProvider>
        <MotionConfig reducedMotion="user">
          <ScrollToTop />
          <div className="flex min-h-dvh flex-col">
            <Header />
            <main id="main" className="flex-1">
              <AnimatedRoutes />
            </main>
            <Footer />
          </div>
        </MotionConfig>
      </LibraryProvider>
    </BrowserRouter>
  );
}
