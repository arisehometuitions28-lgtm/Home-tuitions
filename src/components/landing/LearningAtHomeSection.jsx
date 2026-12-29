import React from 'react';
import { Home, Eye, HeartHandshake, Sparkles, CheckCircle2, PhoneCall } from 'lucide-react';
import learningAtHomeGirlImg from '../../assets/learning-at-home-girl.jpg';

export const LearningAtHomeSection = ({ onGetStarted }) => {
  return (
    <section id="learning-at-home" style={{ padding: '80px 24px', backgroundColor: 'var(--bg-app)', position: 'relative' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '48px',
          alignItems: 'center'
        }}>
          {/* Left Column: Offline Tuition Message & Pillars */}
          <div>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'rgba(249, 115, 22, 0.12)',
              border: '1px solid rgba(249, 115, 22, 0.28)',
              marginBottom: '14px'
            }}>
              <Home size={14} color="var(--primary)" />
              <span style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--primary)' }}>
                Offline &amp; Online Tuition Advantage
              </span>
            </div>

            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.85rem, 3.2vw, 2.45rem)', fontWeight: 800, color: 'var(--text-main)', marginBottom: '10px', lineHeight: 1.18, letterSpacing: '-0.02em' }}>
              LEARNING AT HOME — OFFLINE &amp; ONLINE
            </h2>

            <p style={{
              fontSize: '0.92rem',
              fontWeight: 600,
              color: 'var(--secondary)',
              lineHeight: 1.5,
              marginBottom: '12px'
            }}>
              "Personal attention. Familiar surroundings. Focused 1-on-1 learning."
            </p>

            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '26px' }}>
              True academic breakthroughs happen when a committed educator works 1-on-1 with a learner—either at your home in Visakhapatnam &amp; Vizianagaram or via live interactive online tuition across Andhra Pradesh.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                <div style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(16, 185, 129, 0.12)',
                  color: '#10b981',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <Eye size={18} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 2px' }}>
                    Parental Supervision & Child Safety
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
                    Classes take place right in your study or living room. Parents can easily observe teaching quality and student engagement without travel stress.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                <div style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(56, 189, 248, 0.12)',
                  color: '#38bdf8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <HeartHandshake size={18} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 2px' }}>
                    Zero Screen Fatigue & Deep Focus
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
                    Real notebooks, physical pen-and-paper problem solving, and immediate correction of calculation steps and handwriting.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                <div style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(245, 158, 11, 0.12)',
                  color: 'var(--gold-500)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <Sparkles size={18} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 2px' }}>
                    Consistent District-Wide Punctuality
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
                    Verified educators available across Visakhapatnam, Vizianagaram &amp; Andhra Pradesh, ensuring reliable, punctual doorstep schedules.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Realistic Home Study Photo + Visual Showcase Card */}
          <div className="glass-panel-elevated" style={{
            borderRadius: 'var(--radius-xl)',
            background: 'var(--bg-card)',
            border: '1.5px solid var(--border-subtle)',
            overflow: 'hidden',
            position: 'relative'
          }}>
            <div style={{ height: '210px', position: 'relative', overflow: 'hidden' }}>
              <img
                src={learningAtHomeGirlImg}
                alt="Female home tutor guiding a schoolgirl at a wooden study table at home"
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 25%', display: 'block' }}
                onError={(e) => {
                  e.currentTarget.src = '/learning-at-home-girl.jpg';
                }}
              />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 45%, rgba(7,15,30,0.75) 100%)' }} />
              <div style={{
                position: 'absolute',
                bottom: '12px',
                left: '16px',
                display: 'inline-flex',
                padding: '4px 12px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'rgba(16, 185, 129, 0.94)',
                color: '#ffffff',
                fontSize: '0.74rem',
                fontWeight: 800
              }}>
                ✓ Face-to-Face Mentorship Model
              </div>
            </div>

            <div style={{ padding: '26px 28px' }}>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '14px' }}>
                Why In-Person Home Learning Wins
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <CheckCircle2 size={18} color="#10b981" />
                  <span>Immediate doubt clearance without digital disconnection</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <CheckCircle2 size={18} color="#10b981" />
                  <span>Accountable daily homework and chapter revision</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <CheckCircle2 size={18} color="#10b981" />
                  <span>Exam temperament coaching & real handwriting assessment</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <CheckCircle2 size={18} color="#10b981" />
                  <span>Safe, verified teachers backed by admin approval</span>
                </div>
              </div>

              <div style={{
                marginTop: '22px',
                padding: '14px 16px',
                backgroundColor: 'rgba(249, 115, 22, 0.08)',
                border: '1px solid rgba(249, 115, 22, 0.25)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                flexWrap: 'wrap'
              }}>
                <div>
                  <span style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--primary)', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
                    Direct Coordination Desk
                  </span>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-main)', margin: 0 }}>
                    Coordinator <strong>Nandi Mouli</strong> • Vizag, Vzm & AP
                  </p>
                </div>
                <a
                  href="tel:6300522644"
                  className="btn btn-sunrise btn-sm"
                  style={{ textDecoration: 'none', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <PhoneCall size={14} /> 6300522644
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
