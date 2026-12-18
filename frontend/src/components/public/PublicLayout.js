import React from 'react';
import Navbar from './landing/Navbar';
import Footer from './landing/Footer';
import ChatBot from '../common/ChatBot';
import { ThemeProvider } from '../../context/ThemeContext';
import './PublicLayout.css';
import '../../pages/public/Home.css';
import '../../pages/public/PublicTheme.css';

export default function PublicLayout({ children, className = '' }) {
  return (
    <ThemeProvider>
      <div className={`es-landing-wrapper public-theme exam-landing-theme ${className}`.trim()}>
        {/* Unified Navbar across all pages */}
        <Navbar />

        {/* Main Content Area */}
        <main className="public-page-main" role="main" tabIndex="-1">
          {children}
        </main>

        {/* Clean Enterprise Footer */}
        <Footer />

        {/* Brand AI Assistant */}
        <ChatBot />
      </div>
    </ThemeProvider>
  );
}
