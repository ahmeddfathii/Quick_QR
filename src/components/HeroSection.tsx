import { useEffect, useRef } from 'react';

interface HeroSectionProps {
  onNavigate: (section: string) => void;
}

const featureHighlights = [
  { icon: '⚡', label: 'Instant Generation' },
  { icon: '🎨', label: 'Full Customization' },
  { icon: '📥', label: 'PNG & SVG Export' },
  { icon: '🔒', label: 'Privacy First' },
  { icon: '📱', label: 'Mobile Optimized' },
  { icon: '⭐', label: 'Save Favorites' },
  { icon: '🆓', label: '100% Free' },
  { icon: '🌙', label: 'Dark Mode' },
];

const qrTypes = [
  { icon: '🔗', label: 'URLs', desc: 'Any website link' },
  { icon: '📝', label: 'Text', desc: 'Plain text content' },
  { icon: '📞', label: 'Phone', desc: 'Call directly' },
  { icon: '✉️', label: 'Email', desc: 'Send email instantly' },
  { icon: '📶', label: 'WiFi', desc: 'Share network access' },
  { icon: '💬', label: 'WhatsApp', desc: 'Message directly' },
  { icon: '📸', label: 'Instagram', desc: 'Profile link' },
  { icon: '🎵', label: 'TikTok', desc: 'Profile link' },
];

export default function HeroSection({ onNavigate }: HeroSectionProps) {
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-fade-up');
          (entry.target as HTMLElement).style.opacity = '1';
        }
      });
    }, { threshold: 0.1 });

    const els = heroRef.current?.querySelectorAll('.anim-el');
    els?.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={heroRef}
      style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 24px 60px', position: 'relative' }}
    >
      {/* Badge */}
      <div className="anim-el" style={{ opacity: 0, marginBottom: 28 }}>
        <span className="hero-badge animate-bounce-subtle">
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981', display: 'inline-block', boxShadow: '0 0 6px #10b981' }} />
          Free & Professional QR Generator
        </span>
      </div>

      {/* Main Title */}
      <div className="anim-el delay-1" style={{ opacity: 0, textAlign: 'center', marginBottom: 20 }}>
        <h1 className="hero-title">
          <span className="shimmer-text">Quick</span>
          <span style={{ color: 'var(--text-primary)' }}>QR</span>
        </h1>
      </div>

      {/* Subtitle */}
      <div className="anim-el delay-2" style={{ opacity: 0, textAlign: 'center', marginBottom: 44 }}>
        <p style={{
          fontSize: 'clamp(1.1rem, 3vw, 1.4rem)',
          color: 'var(--text-muted)',
          maxWidth: 560,
          lineHeight: 1.6,
          fontWeight: 400,
        }}>
          Generate QR codes <strong style={{ color: 'var(--accent)', fontWeight: 600 }}>instantly</strong> and{' '}
          <strong style={{ color: 'var(--accent)', fontWeight: 600 }}>professionally</strong>. Customize, download, and share in seconds.
        </p>
      </div>

      {/* CTAs */}
      <div className="anim-el delay-3" style={{ opacity: 0, display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 60 }}>
        <button
          className="btn-primary animate-pulse-glow"
          onClick={() => onNavigate('generator')}
          style={{ fontSize: 16, padding: '15px 36px', borderRadius: 18, display: 'flex', alignItems: 'center', gap: 10 }}
        >
          <span>✨</span> Start Generating
        </button>
        <button
          className="btn-secondary"
          onClick={() => onNavigate('features')}
          style={{ fontSize: 15, display: 'flex', alignItems: 'center', gap: 8 }}
        >
          <span>🔍</span> Explore Features
        </button>
      </div>

      {/* Feature Pills */}
      <div className="anim-el delay-4" style={{ opacity: 0, display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginBottom: 64 }}>
        {featureHighlights.map((f, i) => (
          <div
            key={i}
            className="glass"
            style={{ padding: '8px 16px', borderRadius: 50, display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}
          >
            <span>{f.icon}</span>
            <span>{f.label}</span>
          </div>
        ))}
      </div>

      {/* QR Types Grid */}
      <div className="anim-el delay-5" style={{ opacity: 0, width: '100%', maxWidth: 860 }}>
        <p style={{ textAlign: 'center', fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 20 }}>
          Supported QR Types
        </p>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: 12,
        }}>
          {qrTypes.map((type, i) => (
            <div
              key={i}
              className="glass feature-card"
              style={{ textAlign: 'center', cursor: 'pointer' }}
              onClick={() => onNavigate('generator')}
            >
              <div style={{ fontSize: 28, marginBottom: 8 }}>{type.icon}</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>{type.label}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{type.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <div style={{ position: 'absolute', bottom: 30, left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <span style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Scroll to explore</span>
        <div style={{ width: 22, height: 36, border: '2px solid var(--input-border)', borderRadius: 11, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: 4 }}>
          <div style={{
            width: 4, height: 10, borderRadius: 2, background: 'linear-gradient(to bottom, #6366f1, #8b5cf6)',
            animation: 'scrollDot 1.8s ease-in-out infinite',
          }} />
        </div>
      </div>
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes scrollDot {
          0%   { transform: translateY(0); opacity: 1; }
          60%  { transform: translateY(12px); opacity: 0.3; }
          100% { transform: translateY(0); opacity: 1; }
        }
      ` }} />
    </section>
  );
}
