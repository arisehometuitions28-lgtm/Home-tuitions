import React from 'react';

export const Badge = ({ status, variant, children, icon: Icon }) => {
  const getBadgeClass = (val) => {
    if (variant) return `badge-${variant}`;
    const s = (val || "").toUpperCase();

    if (["APPROVED", "VERIFIED", "ACTIVE", "COMPLETED", "ON TRACK", "PAID", "PRESENT"].includes(s)) {
      return "badge-success";
    }
    if (["PENDING", "UNDER REVIEW", "MATCHING", "IN PROGRESS", "SCHEDULED"].includes(s)) {
      return "badge-warning";
    }
    if (["REJECTED", "SUSPENDED", "CANCELLED", "AT RISK", "MISSED", "OVERDUE", "ABSENT"].includes(s)) {
      return "badge-danger";
    }
    if (["TUTOR SELECTED", "STUDENT CONFIRMATION", "OFFERED", "OPEN"].includes(s)) {
      return "badge-info";
    }
    return "badge-primary";
  };

  return (
    <span className={`badge ${getBadgeClass(status || children)}`}>
      {Icon && <Icon size={12} />}
      {children || status}
    </span>
  );
};
