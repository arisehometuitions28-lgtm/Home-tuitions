export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required. Please log in with authorized credentials.'
      });
    }

    const userRole = String(req.user.role || '').toLowerCase();
    const normalizedRoles = allowedRoles.map(r => String(r).toLowerCase());

    if (!normalizedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        error: `Access denied. Insufficient administrative privileges. Requires one of [${allowedRoles.join(', ')}] role(s).`
      });
    }

    next();
  };
}

export function requireApproved(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required.'
    });
  }

  // Admin is always permitted
  if (req.user.role === 'admin') {
    return next();
  }

  const status = (req.user.status || '').toLowerCase();
  const verification = (req.user.verificationStatus || '').toLowerCase();

  if (status === 'pending' || verification === 'pending' || verification === 'pending verification') {
    return res.status(403).json({
      success: false,
      error: 'Account pending administrator verification. Protected features will unlock once approved.'
    });
  }

  if (status === 'rejected' || verification === 'rejected') {
    return res.status(403).json({
      success: false,
      error: 'Account application was rejected by administrator.'
    });
  }

  if (status === 'suspended') {
    return res.status(403).json({
      success: false,
      error: 'Account is currently suspended. Please contact platform administration.'
    });
  }

  next();
}
