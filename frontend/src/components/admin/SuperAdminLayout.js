import React, { useState, useEffect, useRef } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Inbox,
  TrendingUp,
  CreditCard,
  ShieldCheck,
  Sliders,
  LogOut,
  Menu,
  ExternalLink,
  Search,
  Sun,
  Moon,
  Plus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ThemeProvider, useTheme } from '../../context/ThemeContext';
import toast from 'react-hot-toast';
import logoImg from '../../assets/logo-mark.png';
import '../../pages/super-admin/SuperAdmin.css';

function SuperAdminShell() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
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
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleLogout = () => {
    logout();
    toast.success('Super admin session terminated safely.');
    navigate('/super-admin/login');
  };

  const getBreadcrumb = () => {
    const p = location.pathname;
    if (p.includes('/colleges')) return { group: 'Command center', page: 'Tenants & onboarding' };
    if (p.includes('/enquiries')) return { group: 'Pipeline & revenue', page: 'Institutional leads' };
    if (p.includes('/growth')) return { group: 'Pipeline & revenue', page: 'SEO & growth engine' };
    if (p.includes('/payments')) return { group: 'Pipeline & revenue', page: 'Payments & ledger' };
    if (p.includes('/audit-logs')) return { group: 'Security & policy', page: 'Audit & compliance' };
    if (p.includes('/settings')) return { group: 'Security & policy', page: 'Platform governance' };
    return { group: 'Command center', page: 'Executive overview' };
  };

  const navGroups = [
    {
      title: 'Command center',
      items: [
        { to: '/super-admin/dashboard', icon: LayoutDashboard, label: 'Executive overview' },
        { to: '/super-admin/colleges', icon: Building2, label: 'Tenants & onboarding' },
      ],
    },
    {
      title: 'Pipeline & revenue',
      items: [
        { to: '/super-admin/enquiries', icon: Inbox, label: 'Institutional leads' },
        { to: '/super-admin/growth', icon: TrendingUp, label: 'SEO & growth engine' },
        { to: '/super-admin/payments', icon: CreditCard, label: 'Payments & ledger' },
      ],
    },
    {
      title: 'Security & policy',
      items: [
        { to: '/super-admin/audit-logs', icon: ShieldCheck, label: 'Audit & compliance' },
        { to: '/super-admin/settings', icon: Sliders, label: 'Platform governance' },
      ],
    },
  ];

  const isNavActive = (path) => {
    if (path === '/super-admin/dashboard') {
      return location.pathname === '/super-admin/dashboard' || location.pathname === '/super-admin';
    }
    return location.pathname.startsWith(path);
  };

  const handleNav = (path) => {
    navigate(path);
    setMobileOpen(false);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;
    if (q.includes('lead') || q.includes('enquir') || q.includes('crm') || q.includes('demo')) {
      navigate('/super-admin/enquiries');
    } else if (q.includes('seo') || q.includes('growth') || q.includes('keyword')) {
      navigate('/super-admin/growth');
    } else if (q.includes('pay') || q.includes('rev') || q.includes('mrr') || q.includes('ledger')) {
      navigate('/super-admin/payments');
    } else if (q.includes('audit') || q.includes('log') || q.includes('sec')) {
      navigate('/super-admin/audit-logs');
    } else if (q.includes('set') || q.includes('polic') || q.includes('config') || q.includes('gov')) {
      navigate('/super-admin/settings');
    } else if (q.includes('col') || q.includes('ten') || q.includes('onboard')) {
      navigate('/super-admin/colleges');
    } else {
      navigate('/super-admin/dashboard');
    }
    setSearchQuery('');
    searchInputRef.current?.blur();
  };

  const breadcrumb = getBreadcrumb();
  const displayName = user?.name || 'Master Administrator';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'SA';

  return (
    <div className="sa-layout">
      <div
        className="sa-scrim"
        onClick={() => setMobileOpen(false)}
        style={{ pointerEvents: mobileOpen ? 'auto' : 'none', opacity: mobileOpen ? 1 : 0 }}
        aria-hidden="true"
      />

      {/* ──── SIDEBAR (Exact AdminSidebar Executive v6 Architecture) ──── */}
      <aside className={`sa-side ${mobileOpen ? 'open' : ''}`} aria-label="Super Admin navigation">
        <div className="sa-brand" onClick={() => handleNav('/super-admin/dashboard')}>
          <img src={logoImg} alt="Nexify Examina" className="sa-brand-logo-img" />
          <div>
            <b>Nexify Examina</b>
            <small>Root governance</small>
          </div>
        </div>

        <div className="sa-org">
          <i>{initials}</i>
          <div>
            <b>{displayName}</b>
            <small>Super admin · Global root</small>
          </div>
        </div>

        <nav className="sa-nav-scroll">
          {navGroups.map((group) => (
            <React.Fragment key={group.title}>
              <div className="sa-grp">{group.title}</div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const on = isNavActive(item.to);
                return (
                  <button
                    key={item.to}
                    type="button"
                    className={`sa-nav ${on ? 'on' : ''}`}
                    onClick={() => handleNav(item.to)}
                  >
                    <Icon size={18} strokeWidth={1.75} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </React.Fragment>
          ))}
        </nav>

        <div className="sa-ai-st">
          <span className="sa-dot" />
          Platform mesh online
        </div>

        <button type="button" className="sa-so" onClick={handleLogout}>
          <LogOut size={16} strokeWidth={1.75} />
          <span>Sign out root console</span>
        </button>
      </aside>

      {/* ──── MAIN SHELL & GLASSMORPHIC TOPBAR ──── */}
      <div className="sa-main">
        <header className={`sa-top ${isScrolled ? 'sc' : ''}`}>
          <button
            type="button"
            className="sa-ib sa-menu-btn"
            aria-label="Open navigation"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            <Menu size={18} />
          </button>

          <div className="sa-crumb">
            <span>{breadcrumb.group}</span>
            <span className="sa-crumb-sep" aria-hidden="true">›</span>
            <b>{breadcrumb.page}</b>
          </div>

          <div className="sa-sp" />

          <form onSubmit={handleSearchSubmit} style={{ margin: 0, padding: 0 }}>
            <label className="sa-search">
              <Search size={15} />
              <input
                ref={searchInputRef}
                placeholder="Jump to colleges, leads, logs..."
                aria-label="Quick navigation search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <kbd title="Press / to search">/</kbd>
            </label>
          </form>

          <button
            type="button"
            className="sa-top-cta"
            onClick={() => navigate('/super-admin/colleges')}
            title="Manage institutional directory & approvals"
          >
            <Plus size={15} />
            <span>Onboard Tenant</span>
          </button>

          <button
            type="button"
            className="sa-ib"
            aria-label="Toggle theme"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="sa-ib"
            title="Open public website"
            aria-label="Open public website"
          >
            <ExternalLink size={16} />
          </a>

          <button
            type="button"
            className="sa-me-pill"
            onClick={() => navigate('/super-admin/settings')}
            title={`Signed in as ${displayName}`}
          >
            <span className="sa-me">{initials}</span>
            <span className="sa-me-meta">
              <b>Root</b>
            </span>
          </button>
        </header>

        <main className="sa-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default function SuperAdminLayout() {
  return (
    <ThemeProvider storageKey="nx-superadmin-theme">
      <SuperAdminShell />
    </ThemeProvider>
  );
}
