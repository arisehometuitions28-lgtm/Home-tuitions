import React from 'react';
import { PhoneCall, Mail, ArrowUpRight } from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { InstagramIcon } from './InstagramIcon';
import { useTheme } from '../../context/ThemeContext';

const CONNECT_CHANNELS = [
  {
    id: 'call',
    label: 'Call Coordinator',
    value: '+91 6300522644',
    actionText: 'Call Now',
    href: 'tel:6300522644',
    external: false,
    iconBg: 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)',
    lightBg: 'linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%)',
    darkBg: 'linear-gradient(135deg, rgba(249, 115, 22, 0.18) 0%, rgba(234, 88, 12, 0.08) 100%)',
    borderColor: '#FB923C',
    accentColor: '#EA580C',
    darkAccent: '#FB923C',
    renderIcon: () => <PhoneCall size={22} color="#FFFFFF" />
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    value: '+91 6300522644',
    actionText: 'Chat Now',
    href: 'https://wa.me/916300522644',
    external: true,
    iconBg: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)',
    lightBg: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)',
    darkBg: 'linear-gradient(135deg, rgba(37, 211, 102, 0.18) 0%, rgba(16, 185, 129, 0.08) 100%)',
    borderColor: '#25D366',
    accentColor: '#047857',
    darkAccent: '#34D399',
    renderIcon: () => <WhatsAppIcon size={24} color="#FFFFFF" />
  },
  {
    id: 'instagram',
    label: 'Instagram',
    value: '@arise_home_tuitions',
    actionText: 'Open Profile',
    href: 'https://www.instagram.com/arise_home_tuitions/',
    external: true,
    iconBg: 'linear-gradient(135deg, #F58529 0%, #DD2A7B 55%, #8134AF 100%)',
    lightBg: 'linear-gradient(135deg, #FDF2F8 0%, #FCE7F3 100%)',
    darkBg: 'linear-gradient(135deg, rgba(244, 63, 94, 0.18) 0%, rgba(168, 85, 247, 0.08) 100%)',
    borderColor: '#F43F5E',
    accentColor: '#BE123C',
    darkAccent: '#FB7185',
    renderIcon: () => <InstagramIcon size={22} color="#FFFFFF" />
  },
  {
    id: 'mail',
    label: 'Official Mail',
    value: 'arisehometuitions28@gmail.com',
    actionText: 'Send Email',
    href: 'mailto:arisehometuitions28@gmail.com',
    external: false,
    iconBg: 'linear-gradient(135deg, #0284C7 0%, #1D4ED8 100%)',
    lightBg: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)',
    darkBg: 'linear-gradient(135deg, rgba(56, 189, 248, 0.18) 0%, rgba(37, 99, 235, 0.08) 100%)',
    borderColor: '#38BDF8',
    accentColor: '#0369A1',
    darkAccent: '#38BDF8',
    renderIcon: () => <Mail size={22} color="#FFFFFF" />
  }
];

/**
 * Clickable rectangular channel cards (Phone, WhatsApp, Instagram, Mail).
 * Laid out cleanly in a 2x2 desktop / 1-column mobile grid so full numbers,
 * Instagram handle, and email remain legible without truncation.
 */
export const QuickConnectBoxes = ({ columnsMinWidth = '340px' }) => {
  const { isDark } = useTheme();

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${columnsMinWidth}), 1fr))`,
        gap: '14px',
        width: '100%',
        maxWidth: '960px',
        margin: '0 auto'
      }}
    >
      {CONNECT_CHANNELS.map((ch) => (
        <a
          key={ch.id}
          href={ch.href}
          target={ch.external ? '_blank' : undefined}
          rel={ch.external ? 'noopener noreferrer' : undefined}
          className="gift-shield-card"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            padding: '16px 18px',
            borderRadius: '14px',
            background: isDark ? ch.darkBg : ch.lightBg,
            border: `2px solid ${ch.borderColor}`,
            textDecoration: 'none',
            boxShadow: isDark
              ? '0 8px 20px rgba(0, 0, 0, 0.3)'
              : '0 6px 16px rgba(15, 23, 42, 0.08)',
            cursor: 'pointer',
            minWidth: 0
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: 1 }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                background: ch.iconBg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.18)'
              }}
            >
              {ch.renderIcon()}
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <span
                style={{
                  display: 'block',
                  fontSize: '0.7rem',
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
                  fontSize: '0.94rem',
                  fontWeight: 900,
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
              padding: '7px 12px',
              borderRadius: '9px',
              background: ch.iconBg,
              color: '#FFFFFF',
              fontSize: '0.76rem',
              fontWeight: 800,
              flexShrink: 0,
              whiteSpace: 'nowrap',
              boxShadow: '0 2px 8px rgba(0,0,0,0.16)'
            }}
          >
            {ch.actionText}
            <ArrowUpRight size={13} />
          </span>
        </a>
      ))}
    </div>
  );
};
