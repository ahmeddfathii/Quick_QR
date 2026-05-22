import React from 'react';

interface NavbarProps {
  darkMode: boolean;
  onToggleDark: () => void;
  onNavigate: (section: string) => void;
  currentSection: string;
}

export default function Navbar({ darkMode, onToggleDark, onNavigate, currentSection }: NavbarProps) {
  const [menuOpen, setMenuOpen] = React.useState(false);

  const navItems = [
    { id: 'hero', label: 'Home' },
    { id: 'generator', label: 'Generator' },
    { id: 'features', label: 'Features' },
    { id: 'saved', label: 'Saved QRs' },
  ];

  return (
    <nav className="navbar">
      {/* Logo */}
      <button
        onClick={() => onNavigate('hero')}
        className="flex items-center gap-2.5 group"
        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
      >
        <div style={{
          width: 38, height: 38,
          borderRadius: 12,
          background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(99,102,241,0.4)',
          transition: 'transform 0.2s, box-shadow 0.2s',
          flexShrink: 0,
        }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'scale(1.08)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 6px 20px rgba(99,102,241,0.55)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = 'scale(1)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 12px rgba(99,102,241,0.4)'; }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="3" width="8" height="8" rx="1.5" fill="white"/>
            <rect x="13" y="3" width="8" height="8" rx="1.5" fill="white" opacity="0.7"/>
            <rect x="3" y="13" width="8" height="8" rx="1.5" fill="white" opacity="0.7"/>
            <rect x="15" y="15" width="4" height="4" rx="1" fill="white"/>
            <rect x="13" y="13" width="2" height="2" rx="0.5" fill="white" opacity="0.5"/>
          </svg>
        </div>
        <span className="font-display" style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)' }}>
          Quick<span className="gradient-text">QR</span>
        </span>
      </button>

      {/* Desktop nav */}
      <div className="hidden md:flex items-center gap-1">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            style={{
              padding: '7px 16px',
              borderRadius: 10,
              fontSize: 14,
              fontWeight: 500,
              cursor: 'pointer',
              border: 'none',
              background: currentSection === item.id ? 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.15))' : 'transparent',
              color: currentSection === item.id ? 'var(--accent)' : 'var(--text-muted)',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={e => {
              if (currentSection !== item.id) {
                (e.currentTarget as HTMLButtonElement).style.background = 'var(--glass-bg)';
                (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-primary)';
              }
            }}
            onMouseLeave={e => {
              if (currentSection !== item.id) {
                (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
                (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-muted)';
              }
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Right side actions */}
      <div className="flex items-center gap-3">
        {/* Dark mode toggle */}
        <button
          onClick={onToggleDark}
          aria-label="Toggle dark mode"
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}
        >
          <div className="toggle-track">
            <div className={`toggle-thumb ${darkMode ? 'active' : ''}`}>
              {darkMode ? '🌙' : '☀️'}
            </div>
          </div>
        </button>

        {/* CTA Button */}
        <button
          className="btn-primary hidden md:block"
          onClick={() => onNavigate('generator')}
          style={{ padding: '9px 20px', fontSize: 13 }}
        >
          Generate QR ✨
        </button>

        {/* Mobile menu button */}
        <button
          className="md:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: 'var(--text-primary)', fontSize: 22 }}
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          background: 'var(--toast-bg)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid var(--glass-border)',
          padding: '12px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
          zIndex: 101,
        }}>
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => { onNavigate(item.id); setMenuOpen(false); }}
              style={{
                padding: '12px 16px',
                borderRadius: 10,
                fontSize: 15,
                fontWeight: 500,
                cursor: 'pointer',
                border: 'none',
                background: currentSection === item.id ? 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.15))' : 'transparent',
                color: currentSection === item.id ? 'var(--accent)' : 'var(--text-primary)',
                textAlign: 'left',
                transition: 'all 0.2s',
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </nav>
  );
}
