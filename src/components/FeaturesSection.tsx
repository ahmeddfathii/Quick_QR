const features = [
  {
    icon: '⚡',
    title: 'Instant Generation',
    desc: 'QR codes generated in milliseconds with live preview as you type. No waiting, no delays.',
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.1)',
  },
  {
    icon: '🎨',
    title: 'Full Customization',
    desc: 'Personalize colors, sizes, margins, error correction levels, and rounded styles.',
    color: '#8b5cf6',
    bg: 'rgba(139,92,246,0.1)',
  },
  {
    icon: '📥',
    title: 'Multiple Export Formats',
    desc: 'Download your QR code as high-quality PNG or scalable SVG for any use case.',
    color: '#3b82f6',
    bg: 'rgba(59,130,246,0.1)',
  },
  {
    icon: '🖼️',
    title: 'Logo Embedding',
    desc: 'Add your brand logo directly inside the QR code for professional, branded results.',
    color: '#ec4899',
    bg: 'rgba(236,72,153,0.1)',
  },
  {
    icon: '⭐',
    title: 'Save Favorites',
    desc: 'Save your most-used QR codes locally and access them anytime without regenerating.',
    color: '#10b981',
    bg: 'rgba(16,185,129,0.1)',
  },
  {
    icon: '📶',
    title: '9 QR Types Supported',
    desc: 'URL, text, phone, email, WiFi, WhatsApp, Instagram, Facebook, and TikTok.',
    color: '#6366f1',
    bg: 'rgba(99,102,241,0.1)',
  },
  {
    icon: '🔒',
    title: '100% Private',
    desc: 'All QR codes are generated in your browser. No data is sent to any server.',
    color: '#f43f5e',
    bg: 'rgba(244,63,94,0.1)',
  },
  {
    icon: '📱',
    title: 'Mobile First',
    desc: 'Fully responsive design that works perfectly on any device, screen size, or orientation.',
    color: '#14b8a6',
    bg: 'rgba(20,184,166,0.1)',
  },
  {
    icon: '🌙',
    title: 'Dark Mode',
    desc: 'Switch between stunning light and dark modes with a single click. Easy on the eyes.',
    color: '#64748b',
    bg: 'rgba(100,116,139,0.1)',
  },
];

const stats = [
  { value: '9+', label: 'QR Types' },
  { value: '∞', label: 'Free Generations' },
  { value: '0ms', label: 'Server Delay' },
  { value: '100%', label: 'Private & Secure' },
];

export default function FeaturesSection() {
  return (
    <section style={{ padding: '80px 24px', maxWidth: 1100, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 60 }}>
        <div className="hero-badge" style={{ display: 'inline-flex', marginBottom: 16 }}>
          <span>🚀</span> Why QuickQR?
        </div>
        <h2 className="section-heading" style={{ marginBottom: 16 }}>
          Everything You <span className="gradient-text">Need</span>
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 16, maxWidth: 540, margin: '0 auto' }}>
          A complete QR code solution built with speed, design, and simplicity in mind.
          No account required. No limits. Just results.
        </p>
      </div>

      {/* Stats Bar */}
      <div className="glass-strong" style={{ borderRadius: 24, padding: '28px 36px', marginBottom: 48, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 24 }}>
        {stats.map((stat, i) => (
          <div key={i} style={{ textAlign: 'center' }}>
            <div className="gradient-text" style={{ fontSize: 'clamp(2rem, 5vw, 2.8rem)', fontWeight: 800, fontFamily: 'var(--font-display)', lineHeight: 1 }}>
              {stat.value}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 6, fontWeight: 500 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Features Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
        {features.map((feature, i) => (
          <div
            key={i}
            className="glass feature-card"
            style={{ display: 'flex', gap: 18, alignItems: 'flex-start' }}
          >
            <div style={{
              width: 52, height: 52,
              borderRadius: 16,
              background: feature.bg,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 24,
              flexShrink: 0,
              border: `1px solid ${feature.color}22`,
            }}>
              {feature.icon}
            </div>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6, fontFamily: 'var(--font-display)' }}>
                {feature.title}
              </h3>
              <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6 }}>
                {feature.desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom CTA */}
      <div style={{ textAlign: 'center', marginTop: 60 }}>
        <div className="glass-strong" style={{ borderRadius: 28, padding: '48px 36px', display: 'inline-block', maxWidth: 520 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🎯</div>
          <h3 className="section-heading" style={{ fontSize: 'clamp(1.5rem, 4vw, 2rem)', marginBottom: 12 }}>
            Ready to <span className="gradient-text">Generate?</span>
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: 15, marginBottom: 24, lineHeight: 1.6 }}>
            Start creating professional QR codes for free — no sign-up required.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, color: 'var(--text-muted)' }}>
              <span style={{ color: '#10b981' }}>✓</span> No account needed
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, color: 'var(--text-muted)' }}>
              <span style={{ color: '#10b981' }}>✓</span> Unlimited QR codes
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, color: 'var(--text-muted)' }}>
              <span style={{ color: '#10b981' }}>✓</span> 100% free forever
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
