import React from 'react';
import SEOHead from '../../components/common/SEOHead';
import Navbar from '../../components/public/landing/Navbar';
import HeroSection from '../../components/public/landing/HeroSection';
import StatsProofBand from '../../components/public/landing/StatsProofBand';
import ClusterArchitectureSection from '../../components/public/landing/ClusterArchitectureSection';
import ExamFormatsSection from '../../components/public/landing/ExamFormatsSection';
import IntegrityFeatures from '../../components/public/landing/IntegrityFeatures';
import PlatformShowcase from '../../components/public/landing/PlatformShowcase';
import WorkflowTimeline from '../../components/public/landing/WorkflowTimeline';
import PricingPreview from '../../components/public/landing/PricingPreview';
import SecurityAndFaq from '../../components/public/landing/SecurityAndFaq';
import FinalCta from '../../components/public/landing/FinalCta';
import Footer from '../../components/public/landing/Footer';
import ChatBot from '../../components/common/ChatBot';
import { ThemeProvider } from '../../context/ThemeContext';
import './Home.css';
import './LandingViz.css';
import './PublicTheme.css';

export default function Home() {
  const homeJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': 'https://exam.nexifyforge.in/#organization',
        name: 'Nexify Examina',
        url: 'https://exam.nexifyforge.in/',
        logo: 'https://exam.nexifyforge.in/logo.png',
        founder: {
          '@type': 'Person',
          name: 'Pawan Kumar Yadav',
        },
        foundingLocation: {
          '@type': 'Place',
          name: 'Mohali, Punjab, India',
        },
        description: 'Enterprise online examination, coding assessment, and AI proctoring platform for colleges, universities, and schools.',
      },
      {
        '@type': 'SoftwareApplication',
        '@id': 'https://exam.nexifyforge.in/#software',
        name: 'Nexify Examina Enterprise Proctoring Platform',
        applicationCategory: 'EducationalSoftware',
        operatingSystem: 'All modern browsers (Chrome, Edge, Safari, Firefox)',
        offers: {
          '@type': 'Offer',
          price: '999',
          priceCurrency: 'INR',
          description: 'Plans starting from INR 999/month with institutional campus pilot available',
        },
      },
    ],
  };

  return (
    <ThemeProvider>
      <SEOHead
        title="Nexify Examina — Online Exam & AI Proctoring Platform for Colleges & Schools"
        description="Enterprise online exam and AI proctoring platform for colleges, universities & schools. Conduct MCQs, descriptive & live coding tests with zero student downloads."
        keywords="online exam platform for colleges, AI proctoring software for universities, online examination system for schools, campus placement coding test portal, secure browser lockdown exam, college semester exam software, anti-cheating exam portal, live invigilation platform"
        canonical="https://exam.nexifyforge.in/"
        jsonLd={homeJsonLd}
      />
      <div className="es-landing-wrapper">
        {/* Sticky Navigation */}
        <Navbar />

        <main id="main-content" tabIndex="-1">
          {/* 1. Executive Hero & Interactive Product Preview */}
          <HeroSection />

          {/* 2. Verified Scale Metrics & Institutional Segments */}
          <StatsProofBand />

          {/* 2b. High-Concurrency 16-Node Cluster Architecture & Load Telemetry */}
          <ClusterArchitectureSection />

          {/* 3. Assessment Engines (MCQ, Multi-Language Coding IDE, Descriptive, AI Studio) */}
          <ExamFormatsSection />

          {/* 4. 6-Layer Browser Proctoring & Integrity Controls */}
          <IntegrityFeatures />

          {/* 5. Multi-Role Platform Walkthrough (Invigilator, Admin, Student) */}
          <PlatformShowcase />

          {/* 6. 4-Step Examination Workflow */}
          <WorkflowTimeline />

          {/* 7. Transparent Institutional Pricing Plans */}
          <PricingPreview />

          {/* 8. Security Architecture & FAQs */}
          <SecurityAndFaq />

          {/* 9. Embedded Institutional Demo Request & CTA */}
          <FinalCta />
        </main>

        <Footer />
        <ChatBot />
      </div>
    </ThemeProvider>
  );
}
