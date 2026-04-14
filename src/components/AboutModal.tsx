'use client';

import { useEffect, useState } from 'react';

interface AboutModalProps {
  onClose: () => void;
  temperature: number | null;
  weatherCode: number | null;
  isDay: boolean | null;
}

// Animation timing (ms)
const CONTENT_FADE_DURATION = 300; // How long content takes to fade out
const BACKDROP_FADE_START_DELAY = 300; // When backdrop starts fading (after content starts)
const BACKDROP_FADE_DURATION = 300; // How long backdrop takes to fade out

// WMO weather code to emoji mapping (Ottawa-specific)
function getWeatherEmoji(code: number, isDay: boolean | null): string {
  const isNight = isDay === false;
  if (code === 0) return isNight ? '🌙' : '☀️';                          // Clear sky
  if (code === 1) return isNight ? '🌙' : '🌤️';                         // Mainly clear
  if (code === 2) return isNight ? '🌙' : '⛅';                          // Partly cloudy
  if (code === 3) return '☁️';                          // Overcast
  if (code === 45 || code === 48) return '🌫️';         // Fog / rime fog
  if (code >= 51 && code <= 55) return '🌦️';           // Drizzle
  if (code === 56 || code === 57) return '🌧️';         // Freezing drizzle
  if (code >= 61 && code <= 65) return '🌧️';           // Rain
  if (code === 66 || code === 67) return '🌧️';         // Freezing rain
  if (code >= 71 && code <= 77) return '❄️';            // Snow / snow grains
  if (code >= 80 && code <= 82) return '🌧️';           // Rain showers
  if (code === 85 || code === 86) return '❄️';          // Snow showers
  if (code >= 95 && code <= 99) return '⛈️';            // Thunderstorm (± hail)
  return '';
}

export function AboutModal({ onClose, temperature, weatherCode, isDay }: AboutModalProps) {
  const [visible, setVisible] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [onClose]);

  const handleClose = () => {
    setIsClosing(true); // Keep backdrop visible while content fades
    setVisible(false); // Content disappears immediately (0-CONTENT_FADE_DURATION ms)
    setTimeout(() => {
      setIsClosing(false); // Backdrop starts fading
    }, BACKDROP_FADE_START_DELAY);
    setTimeout(() => {
      onClose();
    }, BACKDROP_FADE_START_DELAY + BACKDROP_FADE_DURATION);
  };

  return (
    <div
      className={`fixed inset-0 z-50 overflow-y-auto modal-backdrop ${isClosing || visible ? 'is-visible' : ''}`}
      style={{
        background: '#ffffff',
        '--backdrop-fade-duration': `${BACKDROP_FADE_DURATION}ms`
      } as React.CSSProperties}
      onClick={handleClose}
    >
      {/* Dismiss button - top right corner */}
      <button
        onClick={handleClose}
        className="flex fixed top-4 right-4 z-[51] p-2 text-gray-600 hover:text-black transition-colors"
        aria-label="Close modal"
        style={{
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          alignItems: 'center',
          justifyContent: 'center',
          width: '40px',
          height: '40px',
        }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      <div
        className={`modal-content ${visible && !isClosing ? 'is-visible' : ''}`}
        style={{ maxWidth: '680px', margin: '0 auto', padding: '80px 40px 120px' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hero image area */}
        <img
          src="/assets/about.jpg"
          alt="Mohan Madhuv with Meghana on their wedding day, 2024"
          style={{
            width: '100%',
            aspectRatio: '16/9',
            objectFit: 'cover',
            marginBottom: '12px',
            borderRadius: '0',
            display: 'block',
          }}
        />
        <p
          style={{
            fontFamily: 'var(--font-jetbrains-mono)',
            fontSize: '12px',
            color: '#999999',
            marginBottom: '48px',
            textAlign: 'left',
            letterSpacing: '0.05em',
          }}
        >
          w/{' '}
          <a
            href="https://www.linkedin.com/in/meghana-muthukumar-1a6728147/"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: '#999999',
              textDecoration: 'none',
              cursor: 'pointer',
              transition: 'all 200ms',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#000000';
              e.currentTarget.style.borderBottomColor = '#000000';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = '#999999';
              e.currentTarget.style.borderBottomColor = '#999999';
            }}
          >
            Meghana
          </a>
          {' '}on our wedding day, 2024
        </p>

        {/* Name */}
        <h1 style={{ fontSize: '40px', fontWeight: 400, color: '#000000', lineHeight: 1.2, marginBottom: '4px' }}>
          Mohan Madhuv
        </h1>

        {/* Role */}
        <p style={{ fontSize: '28px', fontWeight: 400, color: '#999999', marginBottom: '48px' }}>
          Product Designer working in {temperature !== null ? `${temperature}°C ${weatherCode !== null ? getWeatherEmoji(weatherCode, isDay) : ''} ` : ''}🇨🇦
        </p>

        {/* Bio paragraphs */}
        <p style={{ fontSize: '18px', color: '#424242', lineHeight: 1.6, marginBottom: '24px' }}>
          Teams that work on high-stakes problems are what I'm drawn towards. Although I am a Product Designer, titles haven't mattered much to me. Design, product, research, code, or whatever it takes to solve the problem is what I focus on.
        </p>

        <p style={{ fontSize: '18px', color: '#424242', lineHeight: 1.6, marginBottom: '24px' }}>
          I currently work as a product design consultant, helping enterprise clients and stealth startups build native mobile and web experiences with Agentic AI, UX, and visual design. I also mentor students stepping into the world of design.
        </p>

        <p style={{ fontSize: '18px', color: '#424242', lineHeight: 1.6, marginBottom: '24px' }}>
          Previously, I designed financial products at Moneyview to help underserved Indians. Later, as a designer for Scaler, I helped build EdTech products for software learners.
        </p>

        <p style={{ fontSize: '18px', color: '#424242', lineHeight: 1.6, marginBottom: '24px' }}>
          Tinkering has kept my curiosity alive. In my early days, I helped build conversational intelligence for a CRM called SmartKarrot before AI; taught experience design and user research at a design school in India; co-founded an event management start-up; and spearheaded design for engineering and incubation communities.
        </p>

        <p style={{ fontSize: '18px', color: '#424242', lineHeight: 1.6, marginBottom: '48px' }}>
          Aside from work, I am a hobbyist, hacking my way through life. I sketchnote what I learn, and I can solve a Rubik's Cube in about 15 seconds.
        </p>

        <div className="flex flex-col gap-2" style={{ marginBottom: '48px' }}>
          <p>
            <a
              href="https://www.linkedin.com/in/mohandesignsproduct/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-base uppercase transition-all duration-200 cursor-pointer"
              style={{
                color: '#999999',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#000000')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#999999')}
            >
              /More About Me
            </a>
          </p>

          <p>
            <a
              href="https://drive.google.com/file/d/1UshW5yCsSYU7KqURs2UTYTe3B2W_Kgvn/view?usp=sharing"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-base uppercase transition-all duration-200 cursor-pointer"
              style={{
                color: '#999999',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#000000')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#999999')}
            >
              /Resume
            </a>
          </p>
        </div>

        {/* How I Work section - hidden for now
        <p style={{ fontFamily: 'var(--font-jetbrains-mono)', fontSize: '14px', color: '#999999', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '24px' }}>
          How I Work
        </p>

        {[
          { step: '01', title: 'Define the business problem', body: 'Start with the business context. Understand what success looks like from an organisational perspective before touching anything else.' },
          { step: '02', title: 'Identify the underlying user problem', body: 'Dig into what users are actually experiencing. Business problems and user problems are linked — finding that link is where the real design work begins.' },
          { step: '03', title: 'Solve the linked user problem', body: 'Design solutions that address genuine user friction. When user problems are resolved well, business outcomes follow naturally.' },
          { step: '04', title: 'Measure the business impact', body: 'Ship, observe, and close the loop. Good design is only good if it moves the numbers that matter.' },
        ].map(({ step, title, body }) => (
          <div key={step} style={{ marginBottom: '32px' }}>
            <p style={{ fontFamily: 'var(--font-jetbrains-mono)', fontSize: '12px', color: '#999999', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '6px' }}>
              {step}
            </p>
            <p style={{ fontSize: '18px', fontWeight: 500, color: '#000000', marginBottom: '6px' }}>
              {title}
            </p>
            <p style={{ fontSize: '18px', color: '#424242', lineHeight: 1.6 }}>
              {body}
            </p>
          </div>
        ))}
        */}
      </div>
    </div>
  );
}
