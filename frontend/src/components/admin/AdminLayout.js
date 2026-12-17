// src/components/admin/AdminLayout.js — Nexify Examina · College Admin Layout Shell
import React, { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AdminSidebar from './AdminSidebar';
import { NexifyIcon } from './NexifyIcons';
import { SidebarProvider } from '../../context/SidebarContext';
import './NexifyDashboardTheme.css';
import './AdminSidebar.css';

export default function AdminLayout() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // ── Theme State Management (Default Clean Enterprise Light) ─
  useEffect(() => {
    document.documentElement.dataset.palette = 'blue';
  }, []);

  const [isDark, setIsDark] = useState(() => {
    try {
      const saved = localStorage.getItem('nx-theme-v7');
      return saved === 'dark';
    } catch (_) {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = isDark ? 'dark' : 'light';
    try {
      localStorage.setItem('nx-theme-v7', isDark ? 'dark' : 'light');
    } catch (_) {}
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark(prev => !prev);
  };

  // ── Scroll Listener for Header Shadow ───────────────────────
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 8);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // ── Escape Key Listener for Mobile Drawer ───────────────────
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // ── Breadcrumb resolution based on route ────────────────────
  const getBreadcrumb = () => {
    const p = location.pathname;
    if (p.includes('/monitoring')) return { group: 'Command center', page: 'Live monitoring' };
    if (p.includes('/students')) return { group: 'Academic & candidates', page: 'Candidate registry' };
    if (p.includes('/exams/create')) return { group: 'Academic & candidates', page: 'Schedule examination' };
    if (p.includes('/exams')) return { group: 'Academic & candidates', page: 'Examinations center' };
    if (p.includes('/results')) return { group: 'Academic & candidates', page: 'Gradebook & audits' };
    if (p.includes('/ai-questions')) return { group: 'AI intelligence', page: 'AI question studio' };
    if (p.includes('/subscription')) return { group: 'Institutional control', page: 'License & quotas' };
    if (p.includes('/settings')) return { group: 'Institutional control', page: 'Proctoring rules & college' };
    if (p.includes('/support')) return { group: 'Institutional control', page: 'Support & helpdesk' };
    return { group: 'Command center', page: 'Dashboard overview' };
  };

  const breadcrumb = getBreadcrumb();

  const collegeName = user?.collegeName || user?.college_name || user?.name || 'Academic Institution';
  const initials = collegeName
    .split(' ')
    .filter(Boolean)
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'IA';

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    if (q.toLowerCase().includes('exam') || q.toLowerCase().includes('test')) {
      navigate('/admin/exams');
    } else {
      navigate('/admin/students');
    }
  };

  return (
    <SidebarProvider>
      <div className={`admin-shell ${mobileOpen ? 'open' : ''}`}>
        {/* Sidebar */}
        <AdminSidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

        {/* Main Content & Top Bar */}
        <div className="main">
          <header className={`top ${isScrolled ? 'sc' : ''}`} id="top">
            <button 
              className="ib menu" 
              id="menu" 
              aria-label="Open navigation"
              onClick={() => setMobileOpen(prev => !prev)}
            >
              <NexifyIcon name="menu" />
            </button>

            <div className="crumb">
              {breadcrumb.group} / <b>{breadcrumb.page}</b>
            </div>

            <div className="sp"></div>

            <form onSubmit={handleSearchSubmit} style={{ margin: 0, padding: 0 }}>
              <label className="search">
                <NexifyIcon name="search" />
                <input 
                  placeholder="Search candidates or exams" 
                  aria-label="Search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </label>
            </form>

            {/* Dark / Light Mode Toggle */}
            <button
              className="ib"
              id="theme"
              aria-label="Toggle theme"
              onClick={toggleTheme}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              <NexifyIcon name={isDark ? 'sun' : 'moon'} />
            </button>

            <button
              className="ib"
              aria-label="Live monitoring alerts"
              onClick={() => navigate('/admin/monitoring')}
              title="Open Live Proctoring Cockpit"
            >
              <NexifyIcon name="bell" />
            </button>

            <div
              className="me"
              onClick={() => navigate('/admin/settings')}
              title={`Administrator: ${collegeName}`}
            >
              {initials}
            </div>
          </header>

          <main className="admin-page-outlet">
            {location.pathname.endsWith('/dashboard') || location.pathname === '/admin' ? (
              <Outlet />
            ) : (
              <div className="admin-main-content-wrapper">
                <Outlet />
              </div>
            )}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
