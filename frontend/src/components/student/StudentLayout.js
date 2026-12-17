// src/components/student/StudentLayout.js
import React, { useEffect } from 'react';
import StudentSidebar from './StudentSidebar';
import MainContent from './MainContent';
import { SidebarProvider } from '../../context/SidebarContext';
import { ThemeProvider } from '../../context/ThemeContext';
import '../../styles/student-tokens.css';
import './StudentSidebar.css';

export default function StudentLayout() {
  useEffect(() => {
    document.documentElement.dataset.palette = 'blue';
  }, []);

  return (
    <ThemeProvider storageKey="nx-student-theme">
      <SidebarProvider>
        <div className="student-layout">
          <StudentSidebar />
          <MainContent />
        </div>
      </SidebarProvider>
    </ThemeProvider>
  );
}
