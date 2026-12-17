import React, { useState, useEffect, useMemo } from 'react';
import { Outlet, NavLink, useNavigate, useLocation, Link } from 'react-router-dom';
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
  X,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  Search,
  Sun,
  Moon,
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
  const [collapsed, setCollapsed] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        setPaletteOpen(true);
      } else if (e.key === 'Escape') {
        setPaletteOpen(false);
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

  const getPageTitle = () => {
    if (location.pathname.includes('/growth')) return 'SEO & Customer Acquisition';
    if (location.pathname.includes('/enquiries')) return 'Institutional Leads Pipeline';
    if (location.pathname.includes('/colleges')) return 'Multi-Tenant College Directory';
    if (location.pathname.includes('/payments')) return 'Payments & Revenue Ledger';
    if (location.pathname.includes('/audit-logs')) return 'Security Audit & Compliance';
    if (location.pathname.includes('/settings')) return 'Platform Governance & Policies';
    return 'Executive Overview';
  };

  const navLinks = useMemo(() => [
    { to: '/super-admin/dashboard', icon: LayoutDashboard, label: 'Executive Overview', badge: 'Live' },
    { to: '/super-admin/colleges', icon: Building2, label: 'Tenants & Onboarding', badge: null },
    { to: '/super-admin/enquiries', icon: Inbox, label: 'Institutional Leads', badge: 'CRM' },
    { to: '/super-admin/growth', icon: TrendingUp, label: 'SEO & Growth Engine', badge: null },
    { to: '/super-admin/payments', icon: CreditCard, label: 'Payments & Revenue', badge: null },
    { to: '/super-admin/audit-logs', icon: ShieldCheck, label: 'Audit & Compliance', badge: null },
    { to: '/super-admin/settings', icon: Sliders, label: 'Platform Governance', badge: null },
  ], []);

  const filteredPalette = useMemo(() => {
    const q = paletteQuery.trim().toLowerCase();
    if (!q) return navLinks;
    return navLinks.filter((item) => item.label.toLowerCase().includes(q));
  }, [navLinks, paletteQuery]);

  const initial = user?.name ? user.name.trim().slice(0, 2).toUpperCase() : 'SA';

  return (
    <div className="sa-layout">
      {mobileOpen && (
        <div
          className="sa-sidebar-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ──── SIDEBAR ──── */}
      <aside className={`sa-sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="sa-sidebar-header">
          <Link to="/super-admin/dashboard" className="sa-sidebar-brand" onClick={() => setMobileOpen(false)}>
            <img src={logoImg} alt="Nexify Examina Logo" className="sa-brand-logo" />
            {!collapsed && (
              <div className="sa-brand-text-stack">
                <span className="sa-brand-title">
                  Nexify<span>Examina</span>
                </span>
                <span className="sa-brand-badge">
                  <span className="sa-pulse-bullet" />
                  ROOT CONSOLE
                </span>
              </div>
            )}
          </Link>

          <button
            type="button"
            className="sa-collapse-btn"
            onClick={() => setCollapsed((c) => !c)}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
          </button>
        </div>

        <nav className="sa-nav">
          {!collapsed && <div className="sa-nav-section-title">GOVERNANCE &amp; OVERSIGHT</div>}
          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `sa-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? item.label : undefined}
              >
                <Icon />
                {!collapsed && <span>{item.label}</span>}
                {!collapsed && item.badge && <span className="sa-nav-badge">{item.badge}</span>}
              </NavLink>
            );
          })}

          {!collapsed && (
            <div className="sa-cluster-box">
              <div className="sa-cluster-header">
                <span>SYSTEM CLUSTER</span>
                <span className="sa-pulse-bullet" />
              </div>
              <div className="sa-cluster-row">
                <span>PostgreSQL</span>
                <span className="sa-cluster-val">Connected</span>
              </div>
              <div className="sa-cluster-row">
                <span>AI Proctoring</span>
                <span className="sa-cluster-val">1080p Mesh</span>
              </div>
            </div>
          )}
        </nav>

        <div className="sa-sidebar-footer">
          <div className="sa-sidebar-user">
            <div className="sa-user-avatar">{initial}</div>
            {!collapsed && (
              <div className="sa-user-info">
                <span className="sa-user-name">{user?.name || 'Master Admin'}</span>
                <span className="sa-user-role">SUPER ADMINISTRATOR</span>
              </div>
            )}
          </div>

          <button type="button" onClick={handleLogout} className="sa-logout-btn" title="Sign Out">
            <LogOut size={15} />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* ──── MAIN CONTENT CONTAINER ──── */}
      <div className={`sa-main ${collapsed ? 'expanded' : ''}`}>
        <header className="sa-topbar">
          <div className="sa-topbar-left">
            <button
              type="button"
              className="sa-mobile-toggle"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <div className="sa-breadcrumbs">
              <span>Root Governance</span>
              <ChevronRight size={14} />
              <span className="sa-breadcrumb-current">{getPageTitle()}</span>
            </div>
          </div>

          <button
            type="button"
            className="sa-topbar-search"
            onClick={() => setPaletteOpen(true)}
          >
            <Search size={15} />
            <span>Jump to tenant tools, logs, revenue...</span>
            <kbd>/</kbd>
          </button>

          <div className="sa-topbar-right">
            <div className="sa-health-pill">
              <span className="sa-pulse-bullet" />
              <span>Mesh Operational</span>
            </div>

            <button
              type="button"
              className="sa-icon-top-btn"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label="Toggle color theme"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <Link to="/" target="_blank" rel="noreferrer" className="sa-public-link" title="Visit Public Landing Page">
              <span>Live Site</span>
              <ExternalLink size={13} />
            </Link>
          </div>
        </header>

        <main className="sa-content">
          <Outlet />
        </main>
      </div>

      {/* ──── COMMAND PALETTE MODAL ──── */}
      {paletteOpen && (
        <div className="sa-modal-backdrop" onClick={() => setPaletteOpen(false)}>
          <div className="sa-palette" onClick={(e) => e.stopPropagation()}>
            <div className="sa-palette-head">
              <Search size={16} style={{ color: 'var(--sa-c1)' }} />
              <input
                type="text"
                autoFocus
                placeholder="Jump to Super Admin console section..."
                value={paletteQuery}
                onChange={(e) => setPaletteQuery(e.target.value)}
              />
              <button type="button" className="sa-modal-close" onClick={() => setPaletteOpen(false)}>
                <X size={15} />
              </button>
            </div>
            <div className="sa-palette-list">
              {filteredPalette.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.to}
                    type="button"
                    className="sa-palette-item"
                    onClick={() => {
                      navigate(item.to);
                      setPaletteOpen(false);
                      setPaletteQuery('');
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                      <Icon size={15} />
                      <span>{item.label}</span>
                    </span>
                    <ChevronRight size={14} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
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
