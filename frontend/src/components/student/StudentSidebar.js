// src/components/student/StudentSidebar.js — Professional Examination Cockpit Sidebar
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSidebar } from '../../context/SidebarContext';
import { 
  Home,
  FileText,
  Trophy,
  User,
  Settings,
  ShieldCheck,
  LogOut,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';
import logoImg from '../../assets/logo-mark.png';
import './StudentSidebar.css';

export default function StudentSidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { isCollapsed, isMobile, isMobileOpen, toggleSidebar, closeMobileSidebar } = useSidebar();

  const menuSections = [
    {
      title: 'Portal',
      items: [
        {
          id: 'dashboard',
          label: 'Dashboard',
          icon: Home,
          path: '/student/dashboard',
        }
      ]
    },
    {
      title: 'Assessments',
      items: [
        {
          id: 'exams',
          label: 'My Assessments',
          icon: FileText,
          path: '/student/exams',
        },
        {
          id: 'results',
          label: 'Transcripts & Results',
          icon: Trophy,
          path: '/student/results',
        }
      ]
    },
    {
      title: 'Candidate',
      items: [
        {
          id: 'profile',
          label: 'Academic Profile',
          icon: User,
          path: '/student/profile',
        },
        {
          id: 'settings',
          label: 'Hardware & Security',
          icon: Settings,
          path: '/student/settings',
        }
      ]
    }
  ];

  const isActivePath = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const handleLogout = () => {
    logout();
    navigate('/student/login');
  };

  const handleNavClick = (path) => {
    navigate(path);
    closeMobileSidebar();
  };

  const collegeName = user?.collegeName || user?.college_name || 'Partner Institution';
  const studentIdentifier = user?.rollNo || user?.roll_no || user?.studentId || user?.student_id || 'Verified Candidate';
  const collegeInitials = collegeName
    .split(' ')
    .filter(Boolean)
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'NE';

  return (
    <>
      {/* Mobile Backdrop Scrim */}
      {isMobile && isMobileOpen && (
        <div
          className="student-sidebar-backdrop"
          onClick={closeMobileSidebar}
          aria-hidden="true"
        />
      )}

      {/* Main Sidebar Shell */}
      <aside className={`student-sidebar ${isCollapsed ? 'collapsed' : ''} ${isMobile ? 'mobile-sidebar' : ''} ${isMobileOpen ? 'mobile-open' : ''}`}>
        {/* Brand Header */}
        <div className="sidebar-header">
          <div className="sidebar-logo" onClick={() => navigate('/student/dashboard')} style={{ cursor: 'pointer' }}>
            <img
              src={logoImg}
              alt="Nexify Examina"
              className="sidebar-brand-logo-img"
            />
            {!isCollapsed && (
              <div className="sidebar-brand-text">
                <b className="sidebar-brand-name">Nexify Examina</b>
                <small className="sidebar-brand-sub">Student portal</small>
              </div>
            )}
          </div>
          
          <button 
            className="sidebar-toggle"
            onClick={toggleSidebar}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label="Toggle sidebar width"
          >
            {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Institution & Proctoring Pill */}
        {!isCollapsed && (
          <div className="sidebar-org-card" onClick={() => handleNavClick('/student/profile')}>
            <i className="sidebar-org-monogram">{collegeInitials}</i>
            <div className="sidebar-org-meta">
              <b>{collegeName}</b>
              <small>{studentIdentifier}</small>
            </div>
          </div>
        )}

        {!isCollapsed && (
          <div className="sidebar-proctor-status" onClick={() => handleNavClick('/student/settings')}>
            <div className="proctor-status-indicator">
              <span className="proctor-status-dot" />
              <span>Proctor engine ready</span>
            </div>
            <ShieldCheck size={14} />
          </div>
        )}

        {/* Navigation Sections */}
        <nav className="sidebar-nav">
          {menuSections.map((sec, sIdx) => (
            <div key={sIdx} className="nav-section">
              {!isCollapsed && (
                <div className="nav-section-title">{sec.title}</div>
              )}
              
              {sec.items.map((item) => {
                const active = isActivePath(item.path);
                const IconComponent = item.icon;

                return (
                  <button
                    key={item.id}
                    className={`nav-item ${active ? 'active' : ''}`}
                    onClick={() => handleNavClick(item.path)}
                    title={isCollapsed ? item.label : ''}
                  >
                    <IconComponent size={19} className="nav-item-icon" />
                    {!isCollapsed && (
                      <span className="nav-item-text">{item.label}</span>
                    )}
                    {active && <span className="nav-active-pill" />}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* User Card & Logout Footer */}
        <div className="sidebar-footer">
          {!isCollapsed && (
            <div className="sidebar-user-card" onClick={() => navigate('/student/profile')}>
              <div className="user-avatar-initials">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'S'}
              </div>
              <div className="user-details-text">
                <span className="user-name-title">{user?.name || 'Candidate'}</span>
                <span className="user-id-subtitle">
                  {user?.rollNo || user?.roll_no || user?.studentId || user?.student_id || 'Verified Candidate'}
                </span>
              </div>
            </div>
          )}

          <button 
            className="sidebar-logout-btn"
            onClick={handleLogout}
            title={isCollapsed ? 'Logout' : ''}
          >
            <LogOut size={18} />
            {!isCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
