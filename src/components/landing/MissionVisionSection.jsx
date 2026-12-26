import React from 'react';
import { Target, Compass, Quote, CheckCircle2 } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

/**
 * Unified Our Mission & Our Vision Section
 * Displays both Mission and Vision side-by-side inside one cohesive showcase.
 */
export const MissionVisionSection = ({ compact = false }) => {
  const { isDark } = useTheme();

  return (
    <section
      id="mission-vision"
      style={{
        padding: compact ? '24px 0 48px' : '72px 24px',
        backgroundColor: compact ? 'transparent' : 'var(--bg-surface)',
        position: 'relative'
      }}
    >
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 14px',
              borderRadius: '999px',
              backgroundColor: 'rgba(249, 115, 22, 0.12)',
              color: isDark ? '#FB923C' : '#EA580C',
              fontSize: '0.78rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.08em'
            }}
          >
            Our Purpose &amp; Direction
          </span>
          <h2 className="text-h1" style={{ color: 'var(--text-main)', marginTop: '10px', marginBottom: '12px' }}>
            OUR MISSION &amp; OUR VISION
          </h2>
          <p className="text-body" style={{ maxWidth: '640px', margin: '0 auto', color: 'var(--text-secondary)' }}>
            Dedicated to delivering trusted, 1-on-1 offline doorstep home tuition with academic discipline and real student progress.
          </p>
        </div>

        {/* Unified Side-by-Side Combined Mission & Vision Panel */}
        <div
          className="glass-panel"
          style={{
            borderRadius: '22px',
            overflow: 'hidden',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1.5px solid #E2E8F0',
            background: isDark ? 'rgba(15, 29, 56, 0.72)' : '#FFFFFF',
            boxShadow: isDark
              ? '0 16px 40px rgba(0, 0, 0, 0.35)'
              : '0 12px 32px rgba(15, 23, 42, 0.07)'
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))'
            }}
          >
            {/* OUR MISSION */}
            <div
              style={{
                padding: '32px 28px',
                borderBottom: '1px solid var(--border-subtle)',
                borderRight: '1px solid var(--border-subtle)',
                borderTop: '4px solid #F97316',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: '0 4px 12px rgba(249, 115, 22, 0.28)'
                  }}
                >
                  <Target size={22} />
                </div>
                <div>
                  <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#EA580C', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                    What Drives Us Daily
                  </span>
                  <h3 style={{ fontSize: '1.35rem', fontWeight: 900, color: 'var(--text-main)', margin: 0 }}>
                    Our Mission
                  </h3>
                </div>
              </div>

              <p style={{ fontSize: '0.96rem', color: 'var(--text-secondary)', lineHeight: 1.65, margin: 0 }}>
                To empower every learner with focused 1-on-1 offline doorstep home tuition from background-verified educators—building strong fundamentals, exam confidence, and consistent study habits right at home.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', marginTop: 'auto', paddingTop: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main)' }}>
                  <CheckCircle2 size={15} color="#10B981" style={{ flexShrink: 0 }} />
                  <span>Personalized pace for every class (1–12, Inter, JEE &amp; NEET)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main)' }}>
                  <CheckCircle2 size={15} color="#10B981" style={{ flexShrink: 0 }} />
                  <span>100% ID &amp; qualification verified local educators</span>
                </div>
              </div>
            </div>

            {/* OUR VISION */}
            <div
              style={{
                padding: '32px 28px',
                borderBottom: '1px solid var(--border-subtle)',
                borderTop: '4px solid #1D4ED8',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #2563EB 0%, #1E3A8A 100%)',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.28)'
                  }}
                >
                  <Compass size={22} />
                </div>
                <div>
                  <span style={{ fontSize: '0.72rem', fontWeight: 800, color: isDark ? '#60A5FA' : '#1D4ED8', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                    Where We Are Headed
                  </span>
                  <h3 style={{ fontSize: '1.35rem', fontWeight: 900, color: 'var(--text-main)', margin: 0 }}>
                    Our Vision
                  </h3>
                </div>
              </div>

              <p style={{ fontSize: '0.96rem', color: 'var(--text-secondary)', lineHeight: 1.65, margin: 0 }}>
                To become the most trusted home tuition ecosystem across Visakhapatnam, Vizianagaram &amp; Andhra Pradesh—ensuring quality, accountable academic mentorship reaches every household safely and transparently.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', marginTop: 'auto', paddingTop: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main)' }}>
                  <CheckCircle2 size={15} color="#10B981" style={{ flexShrink: 0 }} />
                  <span>Full doorstep coverage across Visakhapatnam, Vizianagaram &amp; AP</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main)' }}>
                  <CheckCircle2 size={15} color="#10B981" style={{ flexShrink: 0 }} />
                  <span>Transparent parent updates &amp; long-term academic excellence</span>
                </div>
              </div>
            </div>
          </div>

          {/* Inspiration Footer inside same combined card */}
          <div
            style={{
              padding: '14px 24px',
              background: isDark ? 'rgba(255, 255, 255, 0.03)' : '#FAF7F2',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              flexWrap: 'wrap',
              textAlign: 'center'
            }}
          >
            <Quote size={16} color="#F59E0B" />
            <span style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-main)', fontStyle: 'italic' }}>
              "Arise, awake, and stop not till the goal is reached."
            </span>
            <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#EA580C' }}>
              — Swami Vivekananda
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
