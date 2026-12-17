// src/components/admin/AdminLayout.js — Nexify Examina · College Admin Layout Shell
import React, { useState, useEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AdminSidebar from './AdminSidebar';
import { NexifyIcon } from './NexifyIcons';
import { SidebarProvider } from '../../context/SidebarContext';
import { usePlatformStatus, OperationalBroadcastBar, MaintenanceLockOverlay } from '../common/PlatformLockGuard';
import './NexifyDashboardTheme.css';
import './AdminSidebar.css';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { status: platformStatus, checking: statusChecking, refreshStatus } = usePlatformStatus({ pollMs: 60000 });
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef(null);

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

  // ── Keyboard Shortcuts (Escape drawer + `/` search focus) ───
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        if (document.activeElement === searchInputRef.current) {
          searchInputRef.current?.blur();
        }
      }
      if (
        e.key === '/' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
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
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;
    if (q.includes('monitor') || q.includes('live') || q.includes('proctor') || q.includes('cam')) {
      navigate('/admin/monitoring');
    } else if (q.includes('result') || q.includes('grade') || q.includes('score') || q.includes('eval')) {
      navigate('/admin/results');
    } else if (q.includes('ai') || q.includes('question')) {
      navigate('/admin/ai-questions');
    } else if (q.includes('create') || q.includes('schedule')) {
      navigate('/admin/exams/create');
    } else if (q.includes('setting') || q.includes('rule') || q.includes('policy')) {
      navigate('/admin/settings');
    } else if (q.includes('plan') || q.includes('sub') || q.includes('license') || q.includes('quota')) {
      navigate('/admin/subscription');
    } else if (q.includes('support') || q.includes('help') || q.includes('ticket')) {
      navigate('/admin/support');
    } else if (q.includes('exam') || q.includes('test')) {
      navigate('/admin/exams');
    } else {
      navigate('/admin/students');
    }
    setSearchQuery('');
    searchInputRef.current?.blur();
  };

  return (
    <SidebarProvider>
      <div className={`admin-shell ${mobileOpen ? 'open' : ''}`}>
        {/* Sidebar */}
        <AdminSidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

        {/* Main Content & Top Bar */}
        <div className="main">
          <OperationalBroadcastBar status={platformStatus} />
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
              <span>{breadcrumb.group}</span>
              <span className="crumb-sep" aria-hidden="true">›</span>
              <b>{breadcrumb.page}</b>
            </div>

            <div className="sp"></div>

            <form onSubmit={handleSearchSubmit} style={{ margin: 0, padding: 0 }}>
              <label className="search">
                <NexifyIcon name="search" />
                <input
                  ref={searchInputRef}
                  placeholder="Jump to exams, candidates, monitor..."
                  aria-label="Quick navigation search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <kbd title="Press / to search">/</kbd>
              </label>
            </form>

            <button
              type="button"
              className="top-cta"
              onClick={() => navigate('/admin/exams/create')}
              title="Create new examination schedule"
            >
              <NexifyIcon name="plus" size={16} />
              <span>Schedule Exam</span>
            </button>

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
              className="ib ib-alerts"
              aria-label="Live monitoring alerts"
              onClick={() => navigate('/admin/monitoring')}
              title="Open Live Proctoring Cockpit"
            >
              <NexifyIcon name="bell" />
            </button>

            <button
              type="button"
              className="me-pill"
              onClick={() => navigate('/admin/settings')}
              title={`Administrator: ${collegeName}`}
            >
              <span className="me">{initials}</span>
              <span className="me-meta">
                <b>Admin</b>
              </span>
            </button>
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

      <MaintenanceLockOverlay
        status={platformStatus}
        checking={statusChecking}
        onRecheck={refreshStatus}
        onLogout={() => {
          logout();
          navigate('/login');
        }}
      />
    </SidebarProvider>
  );
}
