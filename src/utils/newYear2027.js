/**
 * Determines whether the New Year 2027 festive branding & badges are active.
 * Stays active through January 1, 2027 and automatically reverts to normal
 * design starting January 2, 2027 (00:00:00 local time).
 */
export const isNewYear2027Active = (now = new Date()) => {
  const revertAt = new Date(2027, 0, 2, 0, 0, 0);
  return now.getTime() < revertAt.getTime();
};
