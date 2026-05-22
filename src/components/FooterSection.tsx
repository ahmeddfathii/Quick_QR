interface FooterProps {
  onNavigate: (section: string) => void;
}

export default function FooterSection({ onNavigate }: FooterProps) {
  const year = new Date().getFullYear();

  const links = [
    { label: 'Home', section: 'hero' },
    { label: 'Generator', section: 'generator' },
    { label: 'Features', section: 'features' },
    { label: 'Saved QRs', section: 'saved' },
  ];

  const qrTypes = [
    'URL QR Code', 'Text QR Code', 'Phone QR Code',
    'Email QR Code', 'WiFi QR Code', 'WhatsApp QR Code',
    'Instagram QR Code', 'Facebook QR Code', 'TikTok QR Code',
  ];

  return (
    <footer style={{ padding: '60px 24px 30px', borderTop: '1px solid var(--glass-border)', position: 'relative' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 40, marginBottom: 48 }}>
          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 12,
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(99,102,241,0.3)',
              }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="3" width="8" height="8" rx="1.5" fill="white"/>
                  <rect x="13" y="3" width="8" height="8" rx="1.5" fill="white" opacity="0.7"/>
                  <rect x="3" y="13" width="8" height="8" rx="1.5" fill="white" opacity="0.7"/>
                  <rect x="15" y="15" width="4" height="4" rx="1" fill="white"/>
                </svg>
              </div>
              <span className="font-display" style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)' }}>
                Quick<span className="gradient-text">QR</span>
              </span>
            </div>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.7, marginBottom: 16, maxWidth: 260 }}>
              The fastest and most professional free QR code generator. Create, customize, and share instantly.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {['⚡ Fast', '🔒 Private', '🆓 Free'].map((tag, i) => (
                <span key={i} className="glass" style={{ padding: '4px 12px', borderRadius: 50, fontSize: 12, fontWeight: 500, color: 'var(--text-muted)' }}>
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 16 }}>
              Navigation
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {links.map(link => (
                <li key={link.section}>
                  <button
                    onClick={() => onNavigate(link.section)}
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      fontSize: 14, color: 'var(--text-muted)', padding: 0,
                      transition: 'color 0.2s', textAlign: 'left',
                    }}
                    onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.color = 'var(--accent)'}
                    onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-muted)'}
                  >
                    → {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* QR Types */}
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 16 }}>
              QR Code Types
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {qrTypes.map((type, i) => (
                <li key={i} style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--accent)', display: 'inline-block', flexShrink: 0 }} />
                  {type}
                </li>
              ))}
            </ul>
          </div>

          {/* Tech Info */}
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 16 }}>
              How It Works
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                { step: '01', title: 'Choose Type', desc: 'Select your QR code type from 9 options' },
                { step: '02', title: 'Enter Details', desc: 'Fill in your content or credentials' },
                { step: '03', title: 'Customize', desc: 'Pick colors, size, and add your logo' },
                { step: '04', title: 'Download', desc: 'Get your QR as PNG or SVG instantly' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <span style={{
                    fontSize: 11, fontWeight: 700, color: 'var(--accent)',
                    background: 'rgba(99,102,241,0.1)', padding: '3px 8px',
                    borderRadius: 6, flexShrink: 0, letterSpacing: '0.05em',
                  }}>{item.step}</span>
                  <div>
                    <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>{item.title}</p>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="section-divider" style={{ marginBottom: 24 }} />

        {/* Bottom Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            © {year} <strong style={{ color: 'var(--accent)' }}>QuickQR</strong>. All rights reserved. Built with ❤️ and React.
          </p>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', display: 'inline-block', boxShadow: '0 0 6px #10b981' }} />
              All systems operational
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
