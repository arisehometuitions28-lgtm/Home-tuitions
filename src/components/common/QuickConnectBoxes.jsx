import React from 'react';
import { PhoneCall, Mail, ArrowUpRight, Sparkles } from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { InstagramIcon } from './InstagramIcon';
import { useTheme } from '../../context/ThemeContext';
import { useNewYear2027Phase } from '../../utils/newYear2027';

const CONNECT_CHANNELS = [
  {
    id: 'call',
    label: 'Call Coordinator',
    value: '+91 6300522644',
    actionText: 'Call Now',
    href: 'tel:6300522644',
    external: false,
    iconBg: 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)',
    accentColor: '#EA580C',
    darkAccent: '#FB923C',
    renderIcon: () => <PhoneCall size={21} color="#FFFFFF" />
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    value: '+91 6300522644',
    actionText: 'Chat Now',
    href: 'https://wa.me/916300522644',
    external: true,
    iconBg: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)',
    accentColor: '#047857',
    darkAccent: '#34D399',
    renderIcon: () => <WhatsAppIcon size={22} color="#FFFFFF" />
  },
  {
    id: 'instagram',
    label: 'Instagram',
    value: '@arise_home_tuitions',
    actionText: 'Open Profile',
    href: 'https://www.instagram.com/arise_home_tuitions/',
    external: true,
    iconBg: 'linear-gradient(135deg, #F58529 0%, #DD2A7B 55%, #8134AF 100%)',
    accentColor: '#BE123C',
    darkAccent: '#FB7185',
    renderIcon: () => <InstagramIcon size={21} color="#FFFFFF" />
  },
  {
    id: 'mail',
    label: 'Official Mail',
    value: 'arisehometuitions28@gmail.com',
    actionText: 'Send Email',
    href: 'mailto:arisehometuitions28@gmail.com',
    external: false,
    iconBg: 'linear-gradient(135deg, #0284C7 0%, #1D4ED8 100%)',
    accentColor: '#0369A1',
    darkAccent: '#38BDF8',
    renderIcon: () => <Mail size={21} color="#FFFFFF" />
  }
];

/**
 * Combined 4-Channel Quick Connect Panel (Call, WhatsApp, Instagram, Official Mail)
 * Unified into one crisp grid container with clean 1px inner dividers instead
 * of disconnected separate floating boxes.
 */
export const QuickConnectBoxes = ({ columnsMinWidth = '340px', auroraDark = false }) => {
  const { isDark: themeIsDark } = useTheme();
  const isDark = themeIsDark || auroraDark;
  const { isDecorActive: show2027, fullGreeting } = useNewYear2027Phase();

  return (
    <div
      style={{
        width: '100%',
        maxWidth: '960px',
        margin: '0 auto',
        borderRadius: '18px',
        overflow: 'hidden',
        border: show2027
          ? '1.5px solid rgba(245, 158, 11, 0.55)'
          : '1px solid var(--border-subtle)',
        background: isDark ? 'rgba(15, 29, 56, 0.78)' : '#FFFFFF',
        boxShadow: isDark
          ? '0 10px 28px rgba(0, 0, 0, 0.32)'
          : '0 8px 24px rgba(15, 23, 42, 0.07)'
      }}
    >
      {show2027 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            padding: '7px 14px',
            background: isDark
              ? 'linear-gradient(90deg, rgba(245,158,11,0.18) 0%, rgba(249,115,22,0.18) 100%)'
              : 'linear-gradient(90deg, #FEF3C7 0%, #FFEDD5 100%)',
            borderBottom: '1px solid rgba(245, 158, 11, 0.3)',
            fontSize: '0.72rem',
            fontWeight: 900,
            letterSpacing: '0.06em',
            color: isDark ? '#FDE047' : '#9A3412',
            textTransform: 'uppercase'
          }}
        >
          <Sparkles size={12} color={isDark ? '#FDE047' : '#EA580C'} />
          <span>{fullGreeting} • Direct Connect Desk</span>
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${columnsMinWidth}), 1fr))`
        }}
      >
        {CONNECT_CHANNELS.map((ch) => (
          <a
            key={ch.id}
            href={ch.href}
            target={ch.external ? '_blank' : undefined}
            rel={ch.external ? 'noopener noreferrer' : undefined}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              padding: '16px 20px',
              borderBottom: '1px solid var(--border-subtle)',
              borderRight: '1px solid var(--border-subtle)',
              textDecoration: 'none',
              cursor: 'pointer',
              minWidth: 0,
              transition: 'background 0.2s ease'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: 1 }}>
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '11px',
                  background: ch.iconBg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: '0 3px 10px rgba(0, 0, 0, 0.16)'
                }}
              >
                {ch.renderIcon()}
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <span
                  style={{
                    display: 'block',
                    fontSize: '0.68rem',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: isDark ? ch.darkAccent : ch.accentColor,
                    marginBottom: '2px'
                  }}
                >
                  {ch.label}
                </span>
                <strong
                  style={{
                    display: 'block',
                    fontSize: '0.92rem',
                    fontWeight: 800,
                    color: 'var(--text-main)',
                    wordBreak: 'break-word',
                    lineHeight: 1.25
                  }}
                >
                  {ch.value}
                </strong>
              </div>
            </div>

            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '6px 11px',
                borderRadius: '8px',
                background: ch.iconBg,
                color: '#FFFFFF',
                fontSize: '0.74rem',
                fontWeight: 800,
                flexShrink: 0,
                whiteSpace: 'nowrap'
              }}
            >
              {ch.actionText}
              <ArrowUpRight size={13} />
            </span>
          </a>
        ))}
      </div>
    </div>
  );
};
