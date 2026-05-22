import { useState, useEffect, useRef, useCallback } from 'react';
import { ToastProvider } from './components/Toast';
import Navbar from './components/Navbar';
import BackgroundScene from './components/BackgroundScene';
import HeroSection from './components/HeroSection';
import QRGenerator from './components/QRGenerator';
import FeaturesSection from './components/FeaturesSection';
import FooterSection from './components/FooterSection';

function ScrollProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const update = () => {
      const el = document.documentElement;
      const scrolled = el.scrollTop || document.body.scrollTop;
      const total = el.scrollHeight - el.clientHeight;
      setProgress(total > 0 ? (scrolled / total) * 100 : 0);
    };
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  return <div className="scroll-progress" style={{ width: `${progress}%` }} />;
}

type Section = 'hero' | 'generator' | 'features' | 'saved';

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [currentSection, setCurrentSection] = useState<Section>('hero');

  const heroRef = useRef<HTMLDivElement>(null);
  const generatorRef = useRef<HTMLDivElement>(null);
  const featuresRef = useRef<HTMLDivElement>(null);
  const savedRef = useRef<HTMLDivElement>(null);

  // Load dark mode preference
  useEffect(() => {
    const saved = localStorage.getItem('quickqr_darkmode');
    if (saved === 'true') {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    setDarkMode(prev => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      localStorage.setItem('quickqr_darkmode', String(next));
      return next;
    });
  };

  // Track current section on scroll
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY + 100;
      const sections = [
        { id: 'hero', ref: heroRef },
        { id: 'generator', ref: generatorRef },
        { id: 'features', ref: featuresRef },
        { id: 'saved', ref: savedRef },
      ];

      let current: Section = 'hero';
      for (const sec of sections) {
        const el = sec.ref.current;
        if (el && el.offsetTop <= scrollY) {
          current = sec.id as Section;
        }
      }
      setCurrentSection(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navigateTo = useCallback((section: string) => {
    const refs: Record<string, React.RefObject<HTMLDivElement | null>> = {
      hero: heroRef,
      generator: generatorRef,
      features: featuresRef,
      saved: savedRef,
    };
    const ref = refs[section];
    if (ref?.current) {
      const offset = ref.current.offsetTop - 68;
      window.scrollTo({ top: offset, behavior: 'smooth' });
    }
  }, []);

  return (
    <ToastProvider>
      <div style={{ minHeight: '100vh', position: 'relative' }}>
        <ScrollProgress />
        <BackgroundScene />
        <Navbar
          darkMode={darkMode}
          onToggleDark={toggleDarkMode}
          onNavigate={navigateTo}
          currentSection={currentSection}
        />

        <div id="app-content">
          {/* Hero Section */}
          <div ref={heroRef}>
            <HeroSection onNavigate={navigateTo} />
          </div>

          {/* Divider */}
          <div className="section-divider" style={{ maxWidth: 800, margin: '0 auto', marginBottom: 0 }} />

          {/* Generator Section */}
          <div ref={generatorRef} id="generator">
            <QRGenerator />
          </div>

          {/* Divider */}
          <div className="section-divider" style={{ maxWidth: 800, margin: '0 auto' }} />

          {/* Features Section */}
          <div ref={featuresRef} id="features">
            <FeaturesSection />
          </div>

          {/* Divider */}
          <div className="section-divider" style={{ maxWidth: 800, margin: '0 auto' }} />

          {/* Saved / FAQ placeholder section */}
          <div ref={savedRef} id="saved">
            <SavedSection onNavigate={navigateTo} />
          </div>

          {/* Footer */}
          <FooterSection onNavigate={navigateTo} />
        </div>
      </div>
    </ToastProvider>
  );
}

// Inline Saved Section component
function SavedSection({ onNavigate }: { onNavigate: (s: string) => void }) {
  const faqs = [
    { q: 'Are the QR codes generated for free?', a: 'Yes! QuickQR is completely free to use with no limitations, no sign-up, and no watermarks.' },
    { q: 'Where is my data stored?', a: 'Your QR codes and favorites are stored locally in your browser. No data is sent to any server — 100% private.' },
    { q: 'What file formats can I download?', a: 'You can download QR codes as PNG (raster image) or SVG (scalable vector graphic) for any use case.' },
    { q: 'Can I add my logo to the QR code?', a: 'Yes! Use the logo upload feature. We recommend using High (H) error correction for best results with logos.' },
    { q: 'Are the QR codes scannable by all phones?', a: 'Yes, QuickQR generates standard QR codes compatible with all modern smartphone cameras and QR reader apps.' },
    { q: 'Can I use QuickQR on my phone?', a: 'Absolutely! QuickQR is fully optimized for mobile, tablet, and desktop with a responsive layout.' },
  ];

  return (
    <section style={{ padding: '80px 24px', maxWidth: 1100, margin: '0 auto' }}>
      {/* Section Header */}
      <div style={{ textAlign: 'center', marginBottom: 60 }}>
        <div className="hero-badge" style={{ display: 'inline-flex', marginBottom: 16 }}>
          <span>❓</span> FAQ
        </div>
        <h2 className="section-heading" style={{ marginBottom: 16 }}>
          Frequently Asked <span className="gradient-text">Questions</span>
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 16, maxWidth: 500, margin: '0 auto' }}>
          Everything you need to know about QuickQR.
        </p>
      </div>

      {/* FAQ Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16, marginBottom: 60 }}>
        {faqs.map((faq, i) => (
          <FAQCard key={i} question={faq.q} answer={faq.a} />
        ))}
      </div>

      {/* Big CTA */}
      <div className="glass-strong" style={{
        borderRadius: 32, padding: 'clamp(36px, 6vw, 60px)',
        textAlign: 'center',
        background: 'linear-gradient(135deg, rgba(99,102,241,0.08) 0%, rgba(139,92,246,0.08) 50%, rgba(168,85,247,0.08) 100%)',
        border: '1px solid rgba(99,102,241,0.2)',
      }}>
        <div style={{ fontSize: 64, marginBottom: 20 }}>🚀</div>
        <h2 className="section-heading" style={{ marginBottom: 16 }}>
          Start Generating <span className="gradient-text">Now</span>
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 17, maxWidth: 480, margin: '0 auto 32px', lineHeight: 1.7 }}>
          Join thousands of users creating beautiful, professional QR codes with QuickQR.
          Completely free. No sign-up. No limits.
        </p>
        <button
          className="btn-primary animate-pulse-glow"
          onClick={() => onNavigate('generator')}
          style={{ fontSize: 17, padding: '16px 40px', borderRadius: 20, display: 'inline-flex', alignItems: 'center', gap: 10 }}
        >
          <span>✨</span> Generate Your First QR Code
        </button>
        <p style={{ marginTop: 16, fontSize: 13, color: 'var(--text-muted)' }}>
          No credit card • No account • No limits
        </p>
      </div>
    </section>
  );
}

function FAQCard({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className="glass"
      style={{
        borderRadius: 20,
        padding: 24,
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        border: open ? '1px solid rgba(99,102,241,0.3)' : '1px solid var(--glass-border)',
      }}
      onClick={() => setOpen(!open)}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
        <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.4, flex: 1 }}>
          {question}
        </h3>
        <span style={{
          width: 28, height: 28, borderRadius: 8,
          background: open ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'var(--glass-bg)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 14, fontWeight: 700,
          color: open ? 'white' : 'var(--text-muted)',
          transition: 'all 0.25s ease',
          transform: open ? 'rotate(45deg)' : 'rotate(0deg)',
          flexShrink: 0,
          border: '1px solid var(--glass-border)',
        }}>+</span>
      </div>
      {open && (
        <p style={{
          fontSize: 14, color: 'var(--text-muted)',
          lineHeight: 1.7, marginTop: 12,
          animation: 'fadeInUp 0.25s ease',
        }}>
          {answer}
        </p>
      )}
    </div>
  );
}
