// src/components/student/MainContent.js
import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useSidebar } from '../../context/SidebarContext';
import { useAuth } from '../../context/AuthContext';
import { usePlatformStatus, OperationalBroadcastBar, MaintenanceLockOverlay } from '../common/PlatformLockGuard';
import StudentTopBar from './StudentTopBar';
import './StudentSidebar.css';

export default function MainContent() {
  const { isCollapsed } = useSidebar();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { status: platformStatus, checking: statusChecking, refreshStatus } = usePlatformStatus({ pollMs: 60000 });

  return (
    <main className={`student-main-content ${isCollapsed ? 'expanded' : ''}`}>
      <OperationalBroadcastBar status={platformStatus} />
      <StudentTopBar />
      <div className="main-content-wrapper">
        <Outlet />
      </div>
      <MaintenanceLockOverlay
        status={platformStatus}
        checking={statusChecking}
        onRecheck={refreshStatus}
        onLogout={() => {
          logout();
          navigate('/student/login');
        }}
      />
    </main>
  );
}
