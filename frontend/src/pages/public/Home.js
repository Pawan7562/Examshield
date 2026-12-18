import React from 'react';
import SEOHead from '../../components/common/SEOHead';
import Navbar from '../../components/public/landing/Navbar';
import HeroSection from '../../components/public/landing/HeroSection';
import StatsProofBand from '../../components/public/landing/StatsProofBand';
import ExamFormatsSection from '../../components/public/landing/ExamFormatsSection';
import IntegrityFeatures from '../../components/public/landing/IntegrityFeatures';
import PlatformShowcase from '../../components/public/landing/PlatformShowcase';
import WorkflowTimeline from '../../components/public/landing/WorkflowTimeline';
import ClusterArchitectureSection from '../../components/public/landing/ClusterArchitectureSection';
import ComparisonSection from '../../components/public/landing/ComparisonSection';
import PricingPreview from '../../components/public/landing/PricingPreview';
import ResourcesAndTrustSection from '../../components/public/landing/ResourcesAndTrustSection';
import SecurityAndFaq from '../../components/public/landing/SecurityAndFaq';
import FinalCta from '../../components/public/landing/FinalCta';
import Footer from '../../components/public/landing/Footer';
import ChatBot from '../../components/common/ChatBot';
import { ThemeProvider } from '../../context/ThemeContext';
import { INSTITUTIONAL_FAQS } from '../../content/landingContent';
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
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: '+91-9934290491',
          email: 'support@nexifyforge.in',
          contactType: 'sales and institutional support',
          areaServed: 'IN',
        },
        description:
          'Enterprise online examination, coding assessment, and AI proctoring platform for colleges, universities, and schools.',
      },
      {
        '@type': 'WebSite',
        '@id': 'https://exam.nexifyforge.in/#website',
        name: 'Nexify Examina',
        url: 'https://exam.nexifyforge.in/',
        publisher: {
          '@id': 'https://exam.nexifyforge.in/#organization',
        },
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
          description: 'Plans starting from INR 999/month with 14-day institutional campus pilot available',
        },
      },
      {
        '@type': 'FAQPage',
        '@id': 'https://exam.nexifyforge.in/#faq',
        mainEntity: INSTITUTIONAL_FAQS.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a,
          },
        })),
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
        <Navbar />

        <main id="main-content" tabIndex="-1">
          {/* 1. Executive Hero & Interactive Product Preview */}
          <HeroSection />

          {/* 2. Platform Capability Metrics & Institutional Segments */}
          <StatsProofBand />

          {/* 3. Assessment Engines (MCQ, Multi-Language Coding IDE, Descriptive, Question Studio) */}
          <ExamFormatsSection />

          {/* 4. 6-Layer Browser Proctoring & Integrity Controls */}
          <IntegrityFeatures />

          {/* 5. Multi-Role Platform Walkthrough (Invigilator, Admin, Student) */}
          <PlatformShowcase />

          {/* 6. 4-Step Examination Workflow */}
          <WorkflowTimeline />

          {/* 7. High-Concurrency 16-Node Cluster Architecture (IT & Controller Sign-off) */}
          <ClusterArchitectureSection />

          {/* 8. Side-by-Side Comparison: Paper vs Forms+Video vs Nexify Examina */}
          <ComparisonSection />

          {/* 9. Transparent INR Institutional Pricing Plans */}
          <PricingPreview />

          {/* 10. Implementation Guides & Direct Company Ownership Strip */}
          <ResourcesAndTrustSection />

          {/* 11. Security Architecture & Institutional FAQs */}
          <SecurityAndFaq />

          {/* 12. Embedded Institutional Demo Request Form */}
          <FinalCta />
        </main>

        <Footer />
        <ChatBot />
      </div>
    </ThemeProvider>
  );
}
