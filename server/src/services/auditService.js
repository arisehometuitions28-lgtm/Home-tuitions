import { prisma } from '../config/prisma.js';

export async function recordAuditLog({
  adminId,
  adminEmail = '',
  action,
  targetModel,
  targetId,
  safeSummary = '',
  details = '',
  metadata = {},
  ipAddress = ''
}) {
  const note = safeSummary || details || '';

  try {
    const metaStr = typeof metadata === 'object' ? JSON.stringify(metadata) : String(metadata || '');
    return await prisma.adminAuditLog.create({
      data: {
        adminId: adminId || null,
        adminEmail: adminEmail || 'moulinandi519@gmail.com',
        action: action || 'ADMIN_ACTION',
        targetModel: targetModel || 'System',
        targetId: targetId ? String(targetId) : '',
        details: note,
        metadata: metaStr,
        ipAddress: ipAddress || null
      }
    });
  } catch (err) {
    console.warn('[Audit Log Warning] Failed to persist audit log in PostgreSQL:', err.message);
    return null;
  }
}

