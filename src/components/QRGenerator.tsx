import { useState, useRef, useEffect, useCallback } from 'react';
import QRCode from 'qrcode';
import { useToast } from './Toast';

type QRType = 'url' | 'text' | 'phone' | 'email' | 'wifi' | 'whatsapp' | 'instagram' | 'facebook' | 'tiktok';
type ErrorLevel = 'L' | 'M' | 'Q' | 'H';

interface QRTypeConfig {
  label: string;
  icon: string;
  placeholder: string;
  buildString: (vals: Record<string, string>) => string;
  fields: { key: string; label: string; placeholder: string; type?: string }[];
}

const QR_TYPES: Record<QRType, QRTypeConfig> = {
  url: {
    label: 'URL', icon: '🔗',
    placeholder: 'https://example.com',
    buildString: v => v.url?.startsWith('http') ? v.url : `https://${v.url}`,
    fields: [{ key: 'url', label: 'Website URL', placeholder: 'https://example.com' }],
  },
  text: {
    label: 'Text', icon: '📝',
    placeholder: 'Enter any text...',
    buildString: v => v.text,
    fields: [{ key: 'text', label: 'Text Content', placeholder: 'Enter your text here...' }],
  },
  phone: {
    label: 'Phone', icon: '📞',
    placeholder: '+1234567890',
    buildString: v => `tel:${v.phone}`,
    fields: [{ key: 'phone', label: 'Phone Number', placeholder: '+1 234 567 8900', type: 'tel' }],
  },
  email: {
    label: 'Email', icon: '✉️',
    placeholder: 'email@example.com',
    buildString: v => `mailto:${v.email}${v.subject ? `?subject=${encodeURIComponent(v.subject)}` : ''}${v.body ? `&body=${encodeURIComponent(v.body)}` : ''}`,
    fields: [
      { key: 'email', label: 'Email Address', placeholder: 'hello@example.com', type: 'email' },
      { key: 'subject', label: 'Subject (optional)', placeholder: 'Hello there!' },
      { key: 'body', label: 'Message (optional)', placeholder: 'Your message...' },
    ],
  },
  wifi: {
    label: 'WiFi', icon: '📶',
    placeholder: 'WiFi credentials',
    buildString: v => `WIFI:T:${v.security || 'WPA'};S:${v.ssid};P:${v.password};;`,
    fields: [
      { key: 'ssid', label: 'Network Name (SSID)', placeholder: 'MyHomeWiFi' },
      { key: 'password', label: 'Password', placeholder: 'mypassword123', type: 'password' },
      { key: 'security', label: 'Security Type', placeholder: 'WPA' },
    ],
  },
  whatsapp: {
    label: 'WhatsApp', icon: '💬',
    placeholder: '+1234567890',
    buildString: v => `https://wa.me/${v.phone.replace(/\D/g, '')}${v.message ? `?text=${encodeURIComponent(v.message)}` : ''}`,
    fields: [
      { key: 'phone', label: 'Phone Number', placeholder: '+1 234 567 8900', type: 'tel' },
      { key: 'message', label: 'Pre-filled Message (optional)', placeholder: 'Hello!' },
    ],
  },
  instagram: {
    label: 'Instagram', icon: '📸',
    placeholder: 'username',
    buildString: v => `https://instagram.com/${v.username}`,
    fields: [{ key: 'username', label: 'Instagram Username', placeholder: 'your_username' }],
  },
  facebook: {
    label: 'Facebook', icon: '📘',
    placeholder: 'profile URL or username',
    buildString: v => v.url?.startsWith('http') ? v.url : `https://facebook.com/${v.url}`,
    fields: [{ key: 'url', label: 'Profile URL or Username', placeholder: 'username or https://facebook.com/...' }],
  },
  tiktok: {
    label: 'TikTok', icon: '🎵',
    placeholder: 'username',
    buildString: v => `https://tiktok.com/@${v.username.replace('@', '')}`,
    fields: [{ key: 'username', label: 'TikTok Username', placeholder: '@your_username' }],
  },
};

interface SavedQR {
  id: string;
  type: QRType;
  label: string;
  dataUrl: string;
  qrString: string;
  color: string;
  bgColor: string;
  timestamp: number;
}

export default function QRGenerator() {
  const { showToast } = useToast();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  // QR Type
  const [qrType, setQrType] = useState<QRType>('url');
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});

  // Customization
  const [qrSize, setQrSize] = useState(256);
  const [qrColor, setQrColor] = useState('#6366f1');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [margin, setMargin] = useState(2);
  const [errorLevel, setErrorLevel] = useState<ErrorLevel>('M');
  const [roundedStyle, setRoundedStyle] = useState(false);
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [logoSize, setLogoSize] = useState(20); // percentage

  // State
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [qrString, setQrString] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [savedQRs, setSavedQRs] = useState<SavedQR[]>([]);
  const [activeTab, setActiveTab] = useState<'customize' | 'saved'>('customize');

  // Load saved QRs from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('quickqr_saved');
      if (saved) setSavedQRs(JSON.parse(saved));
    } catch {}
  }, []);

  const saveToLocalStorage = (qrs: SavedQR[]) => {
    try { localStorage.setItem('quickqr_saved', JSON.stringify(qrs)); } catch {}
  };

  const buildQRString = useCallback(() => {
    const config = QR_TYPES[qrType];
    try { return config.buildString(fieldValues); } catch { return ''; }
  }, [qrType, fieldValues]);

  const generateQR = useCallback(async () => {
    const str = buildQRString();
    if (!str || str.length < 1) {
      showToast('Please fill in the required fields', 'warning');
      return;
    }

    setIsGenerating(true);
    setQrString(str);

    try {
      const canvas = canvasRef.current!;
      const size = qrSize;

      await QRCode.toCanvas(canvas, str, {
        width: size,
        margin,
        color: { dark: qrColor, light: bgColor },
        errorCorrectionLevel: errorLevel,
      });

      // If rounded style, apply SVG-based rounded corners via a post-process
      if (roundedStyle) {
        await applyRoundedStyle(canvas, str, size);
      }

      // Overlay logo if present
      if (logoDataUrl) {
        await overlayLogo(canvas, logoDataUrl, logoSize);
      }

      const dataUrl = canvas.toDataURL('image/png');
      setQrDataUrl(dataUrl);
      showToast('QR code generated! 🎉', 'success');
    } catch (err) {
      console.error(err);
      showToast('Failed to generate QR code', 'error');
    } finally {
      setIsGenerating(false);
    }
  }, [buildQRString, qrSize, margin, qrColor, bgColor, errorLevel, roundedStyle, logoDataUrl, logoSize, showToast]);

  const applyRoundedStyle = async (canvas: HTMLCanvasElement, str: string, size: number): Promise<void> => {
    const svgStr = await QRCode.toString(str, {
      type: 'svg',
      width: size,
      margin,
      color: { dark: qrColor, light: bgColor },
      errorCorrectionLevel: errorLevel,
    });

    // Parse SVG and round the rectangles
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgStr, 'image/svg+xml');
    const rects = doc.querySelectorAll('rect');
    rects.forEach(rect => {
      const w = parseFloat(rect.getAttribute('width') || '0');
      const h = parseFloat(rect.getAttribute('height') || '0');
      if (w < size * 0.5 && h < size * 0.5) {
        rect.setAttribute('rx', String(Math.min(w, h) * 0.35));
        rect.setAttribute('ry', String(Math.min(w, h) * 0.35));
      }
    });

    const serializer = new XMLSerializer();
    const roundedSvg = serializer.serializeToString(doc.documentElement);
    const blob = new Blob([roundedSvg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);

    await new Promise<void>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const ctx = canvas.getContext('2d')!;
        canvas.width = size;
        canvas.height = size;
        ctx.clearRect(0, 0, size, size);
        ctx.drawImage(img, 0, 0, size, size);
        URL.revokeObjectURL(url);
        resolve();
      };
      img.onerror = reject;
      img.src = url;
    });
  };

  const overlayLogo = async (canvas: HTMLCanvasElement, logoUrl: string, sizePercent: number): Promise<void> => {
    const ctx = canvas.getContext('2d')!;
    const logoImg = new Image();
    await new Promise<void>((resolve, reject) => {
      logoImg.onload = () => resolve();
      logoImg.onerror = reject;
      logoImg.src = logoUrl;
    });

    const logoW = (canvas.width * sizePercent) / 100;
    const logoH = (logoImg.height / logoImg.width) * logoW;
    const x = (canvas.width - logoW) / 2;
    const y = (canvas.height - logoH) / 2;
    const padding = 6;

    // White background behind logo
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.roundRect(x - padding, y - padding, logoW + padding * 2, logoH + padding * 2, 8);
    ctx.fill();

    ctx.drawImage(logoImg, x, y, logoW, logoH);
  };

  // Live preview with debounce
  useEffect(() => {
    const str = buildQRString();
    if (!str) return;
    const timer = setTimeout(() => {
      QRCode.toCanvas(canvasRef.current!, str, {
        width: Math.min(qrSize, 300),
        margin,
        color: { dark: qrColor, light: bgColor },
        errorCorrectionLevel: errorLevel,
      }).then(() => {
        if (logoDataUrl) overlayLogo(canvasRef.current!, logoDataUrl, logoSize);
      }).catch(() => {});
    }, 400);
    return () => clearTimeout(timer);
  }, [buildQRString, qrSize, qrColor, bgColor, margin, errorLevel, logoDataUrl, logoSize]);

  const downloadPNG = async () => {
    if (!qrDataUrl) { showToast('Generate a QR code first', 'warning'); return; }
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `quickqr-${qrType}-${Date.now()}.png`;
    a.click();
    showToast('Downloaded as PNG 📥', 'success');
  };

  const downloadSVG = async () => {
    const str = buildQRString();
    if (!str) { showToast('Generate a QR code first', 'warning'); return; }
    try {
      const svg = await QRCode.toString(str, {
        type: 'svg',
        width: qrSize,
        margin,
        color: { dark: qrColor, light: bgColor },
        errorCorrectionLevel: errorLevel,
      });
      const blob = new Blob([svg], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `quickqr-${qrType}-${Date.now()}.svg`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Downloaded as SVG 🎨', 'success');
    } catch {
      showToast('Failed to download SVG', 'error');
    }
  };

  const copyText = () => {
    const str = buildQRString();
    if (!str) { showToast('Nothing to copy', 'warning'); return; }
    navigator.clipboard.writeText(str).then(() => showToast('Copied to clipboard! 📋', 'success')).catch(() => showToast('Failed to copy', 'error'));
  };

  const copyQRImage = async () => {
    if (!qrDataUrl) { showToast('Generate a QR code first', 'warning'); return; }
    try {
      const res = await fetch(qrDataUrl);
      const blob = await res.blob();
      const item = new ClipboardItem({ 'image/png': blob });
      await navigator.clipboard.write([item]);
      showToast('QR image copied to clipboard! 🖼️', 'success');
    } catch {
      showToast('Copy not supported in this browser', 'warning');
    }
  };

  const shareQR = async () => {
    if (!qrDataUrl) { showToast('Generate a QR code first', 'warning'); return; }
    if (navigator.share) {
      try {
        const res = await fetch(qrDataUrl);
        const blob = await res.blob();
        const file = new File([blob], 'quickqr.png', { type: 'image/png' });
        await navigator.share({ files: [file], title: 'QuickQR Code', text: 'Generated with QuickQR' });
      } catch {
        navigator.clipboard.writeText(qrString).then(() => showToast('Link copied for sharing! 🔗', 'info'));
      }
    } else {
      navigator.clipboard.writeText(qrString).then(() => showToast('QR content copied to clipboard! 📋', 'info'));
    }
  };

  const saveQR = () => {
    if (!qrDataUrl) { showToast('Generate a QR code first', 'warning'); return; }
    const newQR: SavedQR = {
      id: Math.random().toString(36).slice(2),
      type: qrType,
      label: QR_TYPES[qrType].label + ' QR',
      dataUrl: qrDataUrl,
      qrString,
      color: qrColor,
      bgColor,
      timestamp: Date.now(),
    };
    const updated = [newQR, ...savedQRs.slice(0, 19)];
    setSavedQRs(updated);
    saveToLocalStorage(updated);
    showToast('Saved to favorites! ⭐', 'success');
  };

  const deleteSavedQR = (id: string) => {
    const updated = savedQRs.filter(q => q.id !== id);
    setSavedQRs(updated);
    saveToLocalStorage(updated);
    showToast('Removed from favorites', 'info');
  };

  const clearAll = () => {
    setFieldValues({});
    setQrDataUrl(null);
    setQrString('');
    setLogoDataUrl(null);
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    showToast('Cleared!', 'info');
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) { showToast('Logo must be under 1MB', 'warning'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => setLogoDataUrl(ev.target?.result as string);
    reader.readAsDataURL(file);
    showToast('Logo uploaded! 🖼️', 'success');
  };

  const currentConfig = QR_TYPES[qrType];

  return (
    <section id="generator-section" style={{ padding: '60px 24px', maxWidth: 1100, margin: '0 auto' }}>
      {/* Section Header */}
      <div style={{ textAlign: 'center', marginBottom: 48 }}>
        <div className="hero-badge" style={{ display: 'inline-flex', marginBottom: 16 }}>
          <span>🔮</span> QR Generator
        </div>
        <h2 className="section-heading" style={{ marginBottom: 14 }}>
          Create Your <span className="gradient-text">Perfect QR</span>
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 16, maxWidth: 500, margin: '0 auto' }}>
          Choose a type, fill in the details, customize your style, and generate instantly.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 400px)', gap: 24, alignItems: 'start' }} id="gen-grid">
        {/* Left: Input + Customization */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* QR Type Selector */}
          <div className="glass-strong" style={{ borderRadius: 24, padding: 24 }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 14 }}>
              QR Code Type
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {(Object.entries(QR_TYPES) as [QRType, QRTypeConfig][]).map(([type, config]) => (
                <button
                  key={type}
                  className={`tab-btn ${qrType === type ? 'active' : ''}`}
                  onClick={() => { setQrType(type); setFieldValues({}); }}
                >
                  {config.icon} {config.label}
                </button>
              ))}
            </div>
          </div>

          {/* Input Fields */}
          <div className="glass-strong" style={{ borderRadius: 24, padding: 24 }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 16 }}>
              {currentConfig.icon} {currentConfig.label} Details
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {currentConfig.fields.map(field => (
                <div key={field.key}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>
                    {field.label}
                  </label>
                  {field.key === 'security' ? (
                    <div style={{ position: 'relative' }}>
                      <select
                        className="glass-select"
                        value={fieldValues[field.key] || 'WPA'}
                        onChange={e => setFieldValues(prev => ({ ...prev, [field.key]: e.target.value }))}
                        style={{ color: 'var(--text-primary)' }}
                      >
                        <option value="WPA">WPA/WPA2</option>
                        <option value="WEP">WEP</option>
                        <option value="nopass">No Password</option>
                      </select>
                      <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text-muted)', fontSize: 12 }}>▼</span>
                    </div>
                  ) : (
                    <input
                      className="glass-input"
                      type={field.type || 'text'}
                      placeholder={field.placeholder}
                      value={fieldValues[field.key] || ''}
                      onChange={e => setFieldValues(prev => ({ ...prev, [field.key]: e.target.value }))}
                      onKeyDown={e => { if (e.key === 'Enter') generateQR(); }}
                    />
                  )}
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: 10, marginTop: 20, flexWrap: 'wrap' }}>
              <button
                className="btn-primary"
                onClick={generateQR}
                disabled={isGenerating}
                style={{ flex: 1, minWidth: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
              >
                {isGenerating ? (
                  <><span className="spinner" /><span>Generating...</span></>
                ) : (
                  <><span>✨</span><span>Generate QR</span></>
                )}
              </button>
              <button className="btn-danger" onClick={clearAll} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>🗑️</span> Clear
              </button>
            </div>
          </div>

          {/* Tabs: Customize / Saved */}
          <div className="glass-strong" style={{ borderRadius: 24, padding: 24 }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
              <button className={`tab-btn ${activeTab === 'customize' ? 'active' : ''}`} onClick={() => setActiveTab('customize')}>
                🎨 Customize
              </button>
              <button className={`tab-btn ${activeTab === 'saved' ? 'active' : ''}`} onClick={() => setActiveTab('saved')}>
                ⭐ Saved ({savedQRs.length})
              </button>
            </div>

            {activeTab === 'customize' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                {/* Size */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)' }}>QR Size</label>
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--accent)' }}>{qrSize}px</span>
                  </div>
                  <input
                    type="range" className="glass-range"
                    min={128} max={512} step={8}
                    value={qrSize}
                    onChange={e => {
                      const v = Number(e.target.value);
                      setQrSize(v);
                      const pct = ((v - 128) / (512 - 128)) * 100;
                      e.target.style.setProperty('--value', `${pct}%`);
                    }}
                    style={{ '--value': `${((qrSize - 128) / (512 - 128)) * 100}%` } as React.CSSProperties}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4, fontSize: 11, color: 'var(--text-muted)' }}>
                    <span>128px</span><span>512px</span>
                  </div>
                </div>

                {/* Colors */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 8 }}>QR Color</label>
                    <div className="color-picker-wrapper">
                      <div className="color-swatch" style={{ background: qrColor }}>
                        <input type="color" value={qrColor} onChange={e => setQrColor(e.target.value)} />
                      </div>
                      <input
                        className="glass-input"
                        value={qrColor}
                        onChange={e => setQrColor(e.target.value)}
                        style={{ padding: '8px 12px', fontSize: 13, fontFamily: 'monospace' }}
                        placeholder="#6366f1"
                      />
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 8 }}>Background</label>
                    <div className="color-picker-wrapper">
                      <div className="color-swatch" style={{ background: bgColor, border: '2px solid var(--input-border)' }}>
                        <input type="color" value={bgColor} onChange={e => setBgColor(e.target.value)} />
                      </div>
                      <input
                        className="glass-input"
                        value={bgColor}
                        onChange={e => setBgColor(e.target.value)}
                        style={{ padding: '8px 12px', fontSize: 13, fontFamily: 'monospace' }}
                        placeholder="#ffffff"
                      />
                    </div>
                  </div>
                </div>

                {/* Margin */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)' }}>Margin</label>
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--accent)' }}>{margin}</span>
                  </div>
                  <input
                    type="range" className="glass-range"
                    min={0} max={8} step={1}
                    value={margin}
                    onChange={e => {
                      const v = Number(e.target.value);
                      setMargin(v);
                      const pct = (v / 8) * 100;
                      e.target.style.setProperty('--value', `${pct}%`);
                    }}
                    style={{ '--value': `${(margin / 8) * 100}%` } as React.CSSProperties}
                  />
                </div>

                {/* Error Correction & Rounded */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 8 }}>Error Correction</label>
                    <div style={{ position: 'relative' }}>
                      <select
                        className="glass-select"
                        value={errorLevel}
                        onChange={e => setErrorLevel(e.target.value as ErrorLevel)}
                        style={{ color: 'var(--text-primary)' }}
                      >
                        <option value="L">L – Low (7%)</option>
                        <option value="M">M – Medium (15%)</option>
                        <option value="Q">Q – High (25%)</option>
                        <option value="H">H – Max (30%)</option>
                      </select>
                      <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text-muted)', fontSize: 12 }}>▼</span>
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 8 }}>Rounded Style</label>
                    <button
                      onClick={() => setRoundedStyle(!roundedStyle)}
                      style={{
                        width: '100%',
                        padding: '10px',
                        borderRadius: 12,
                        border: `1.5px solid ${roundedStyle ? 'var(--accent)' : 'var(--input-border)'}`,
                        background: roundedStyle ? 'rgba(99,102,241,0.1)' : 'var(--input-bg)',
                        color: roundedStyle ? 'var(--accent)' : 'var(--text-muted)',
                        cursor: 'pointer',
                        fontSize: 13,
                        fontWeight: 500,
                        transition: 'all 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                      }}
                    >
                      {roundedStyle ? '✅' : '⬜'} {roundedStyle ? 'Enabled' : 'Disabled'}
                    </button>
                  </div>
                </div>

                {/* Logo Upload */}
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 8 }}>
                    Logo Inside QR (requires H error level)
                  </label>
                  {logoDataUrl ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, borderRadius: 12, background: 'var(--input-bg)', border: '1.5px solid var(--input-border)' }}>
                      <img src={logoDataUrl} style={{ width: 40, height: 40, objectFit: 'contain', borderRadius: 8 }} alt="logo" />
                      <div style={{ flex: 1 }}>
                        <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 4 }}>Logo uploaded</p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <input
                            type="range" className="glass-range"
                            min={10} max={35} step={1}
                            value={logoSize}
                            onChange={e => {
                              const v = Number(e.target.value);
                              setLogoSize(v);
                              const pct = ((v - 10) / 25) * 100;
                              e.target.style.setProperty('--value', `${pct}%`);
                            }}
                             style={Object.assign({ flex: 1 }, { '--value': `${((logoSize - 10) / 25) * 100}%` }) as React.CSSProperties}
                          />
                          <span style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 600, whiteSpace: 'nowrap' }}>{logoSize}%</span>
                        </div>
                      </div>
                      <button onClick={() => setLogoDataUrl(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: 'var(--text-muted)' }}>✕</button>
                    </div>
                  ) : (
                    <div className="logo-upload-zone" onClick={() => logoInputRef.current?.click()}>
                      <span style={{ fontSize: 28, display: 'block', marginBottom: 6 }}>🖼️</span>
                      <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Click to upload logo (PNG, SVG recommended)</span>
                      <input ref={logoInputRef} type="file" accept="image/*" onChange={handleLogoUpload} style={{ display: 'none' }} />
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'saved' && (
              <div>
                {savedQRs.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
                    <div style={{ fontSize: 48, marginBottom: 12 }}>⭐</div>
                    <p style={{ fontSize: 15, fontWeight: 500 }}>No saved QR codes yet</p>
                    <p style={{ fontSize: 13, marginTop: 4 }}>Generate and save your favorite QR codes here</p>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12 }}>
                    {savedQRs.map(qr => (
                      <div key={qr.id} className="glass saved-qr-card" style={{ textAlign: 'center' }}>
                        <img src={qr.dataUrl} alt={qr.label} style={{ width: '100%', borderRadius: 10, marginBottom: 8 }} />
                        <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {QR_TYPES[qr.type]?.icon} {qr.label}
                        </p>
                        <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>
                          {new Date(qr.timestamp).toLocaleDateString()}
                        </p>
                        <div style={{ display: 'flex', gap: 4, justifyContent: 'center' }}>
                          <button
                            style={{ flex: 1, padding: '5px', borderRadius: 8, border: 'none', background: 'rgba(99,102,241,0.15)', color: 'var(--accent)', cursor: 'pointer', fontSize: 11 }}
                            onClick={() => {
                              const a = document.createElement('a');
                              a.href = qr.dataUrl;
                              a.download = `quickqr-${qr.type}.png`;
                              a.click();
                            }}
                          >↓ Save</button>
                          <button
                            style={{ padding: '5px 8px', borderRadius: 8, border: 'none', background: 'rgba(244,63,94,0.15)', color: '#f43f5e', cursor: 'pointer', fontSize: 11 }}
                            onClick={() => deleteSavedQR(qr.id)}
                          >✕</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: Preview & Actions */}
        <div style={{ position: 'sticky', top: 88 }}>
          <div className="glass-strong" style={{ borderRadius: 28, padding: 28, display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Preview */}
            <div>
              <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 16, textAlign: 'center' }}>
                QR Preview
              </p>

              <div className="qr-preview-wrapper" ref={previewRef} style={{ position: 'relative', minHeight: 220 }}>
                {isGenerating ? (
                  <div style={{ textAlign: 'center', padding: 40 }}>
                    <div style={{ width: 48, height: 48, border: '3px solid rgba(99,102,241,0.2)', borderTop: '3px solid #6366f1', borderRadius: '50%', animation: 'spin-slow 0.8s linear infinite', margin: '0 auto 12px' }} />
                    <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Generating...</p>
                  </div>
                ) : (
                  <div className="qr-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, width: '100%', position: 'relative' }}>
                    <canvas
                      ref={canvasRef}
                      style={{
                        maxWidth: '100%',
                        maxHeight: 280,
                        borderRadius: 14,
                        display: buildQRString() ? 'block' : 'none',
                        width: 'auto',
                        height: 'auto',
                      }}
                    />
                    {!buildQRString() && (
                      <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px 0' }}>
                        <div style={{ fontSize: 56, marginBottom: 10 }}>📱</div>
                        <p style={{ fontSize: 15, fontWeight: 500 }}>Live Preview</p>
                        <p style={{ fontSize: 13, marginTop: 4 }}>Fill in details above</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* QR Info */}
            {qrString && (
              <div style={{ padding: '12px 16px', borderRadius: 14, background: 'var(--input-bg)', border: '1px solid var(--input-border)' }}>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>QR Content</p>
                <p style={{ fontSize: 13, color: 'var(--text-primary)', wordBreak: 'break-all', lineHeight: 1.5 }}>
                  {qrString.length > 60 ? qrString.slice(0, 60) + '…' : qrString}
                </p>
              </div>
            )}

            {/* Download Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <button className="btn-icon" onClick={downloadPNG} style={{ justifyContent: 'center', width: '100%' }}>
                  <span>📥</span> PNG
                </button>
                <button className="btn-icon" onClick={downloadSVG} style={{ justifyContent: 'center', width: '100%' }}>
                  <span>🎨</span> SVG
                </button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                <button className="btn-icon" onClick={copyText} style={{ justifyContent: 'center', width: '100%', fontSize: 12 }}>
                  <span>📋</span> Text
                </button>
                <button className="btn-icon" onClick={copyQRImage} style={{ justifyContent: 'center', width: '100%', fontSize: 12 }}>
                  <span>🖼️</span> Image
                </button>
                <button className="btn-icon" onClick={shareQR} style={{ justifyContent: 'center', width: '100%', fontSize: 12 }}>
                  <span>🔗</span> Share
                </button>
              </div>
              <button
                onClick={saveQR}
                style={{
                  width: '100%',
                  padding: '11px',
                  borderRadius: 14,
                  border: '1.5px dashed var(--input-border)',
                  background: 'transparent',
                  color: 'var(--accent)',
                  cursor: 'pointer',
                  fontSize: 14,
                  fontWeight: 600,
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                }}
                onMouseEnter={e => { (e.currentTarget).style.background = 'rgba(99,102,241,0.08)'; (e.currentTarget).style.borderColor = 'var(--accent)'; }}
                onMouseLeave={e => { (e.currentTarget).style.background = 'transparent'; (e.currentTarget).style.borderColor = 'var(--input-border)'; }}
              >
                <span>⭐</span> Save to Favorites
              </button>
            </div>

            {/* Color Preset Swatches */}
            <div>
              <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Quick Color Presets</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {[
                  { qr: '#6366f1', bg: '#ffffff', label: 'Indigo' },
                  { qr: '#000000', bg: '#ffffff', label: 'Classic' },
                  { qr: '#10b981', bg: '#ffffff', label: 'Emerald' },
                  { qr: '#f43f5e', bg: '#ffffff', label: 'Rose' },
                  { qr: '#f59e0b', bg: '#ffffff', label: 'Amber' },
                  { qr: '#3b82f6', bg: '#ffffff', label: 'Blue' },
                  { qr: '#8b5cf6', bg: '#f5f3ff', label: 'Purple' },
                  { qr: '#ffffff', bg: '#1e1b4b', label: 'Night' },
                ].map((preset, i) => (
                  <button
                    key={i}
                    title={preset.label}
                    onClick={() => { setQrColor(preset.qr); setBgColor(preset.bg); }}
                    style={{
                      width: 32, height: 32,
                      borderRadius: 8,
                      border: `2px solid ${qrColor === preset.qr && bgColor === preset.bg ? 'var(--accent)' : 'var(--input-border)'}`,
                      background: `linear-gradient(135deg, ${preset.qr} 50%, ${preset.bg} 50%)`,
                      cursor: 'pointer',
                      transition: 'transform 0.2s, border-color 0.2s',
                      boxShadow: qrColor === preset.qr && bgColor === preset.bg ? '0 0 0 3px rgba(99,102,241,0.25)' : 'none',
                    }}
                    onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.15)'}
                    onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)'}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Responsive: stack on mobile */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media (max-width: 768px) {
          #gen-grid {
            grid-template-columns: 1fr !important;
          }
          #gen-grid > div:last-child {
            position: static !important;
          }
        }
      ` }} />
    </section>
  );
}
