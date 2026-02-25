import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';

import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';

import HomePage from './pages/HomePage';
import BlogPage from './pages/BlogPage';
import ArticlePage from './pages/ArticlePage';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import DashboardPage from './pages/DashboardPage';
import EditorPage from './pages/EditorPage';
import SearchPage from './pages/SearchPage';
import CategoriesPage from './pages/CategoriesPage';
import ProfilePage from './pages/ProfilePage';
import AuthorPage from './pages/AuthorPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';

import './styles/pages.css';

const qc = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
});

// Protected route wrapper
function Protected({ children, requiredRole }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="spinner" style={{ marginTop: '10rem' }} />;
  if (!user) return <Navigate to="/login" replace />;
  if (requiredRole && !['editor', 'admin'].includes(user.role)) {
    return <Navigate to="/" replace />;
  }
  return children;
}

function AppLayout() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/article/:slug" element={<ArticlePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/category/:slug" element={<CategoriesPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/author/:username" element={<AuthorPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy" element={<PrivacyPolicyPage />} />
        <Route path="/dashboard" element={
          <Protected><DashboardPage /></Protected>
        } />
        <Route path="/dashboard/editor" element={
          <Protected><EditorPage /></Protected>
        } />
        <Route path="*" element={
          <div className="container" style={{ paddingTop: '8rem', textAlign: 'center' }}>
            <h1>404</h1>
            <p style={{ color: 'var(--color-text-muted)' }}>Page not found</p>
          </div>
        } />
      </Routes>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <BrowserRouter>
        <ScrollToTop />
        <AuthProvider>
          <AppLayout />
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#1C2128',
                color: '#E6EDF3',
                border: '1px solid rgba(255,255,255,0.1)',
                fontFamily: "'Source Sans 3', sans-serif",
              },
              success: { iconTheme: { primary: '#3FB950', secondary: '#1C2128' } },
              error: { iconTheme: { primary: '#C8002D', secondary: '#fff' } },
            }}
          />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
