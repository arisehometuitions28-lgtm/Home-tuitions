import { normalizeEmail, normalizeMobileNumber } from '../utils/cryptoUtils.js';
import { checkBodySafety, stripHtmlTags } from '../utils/sanitizeUtils.js';

export function validateStudentRegistration(body = {}) {
  const safety = checkBodySafety(body);
  if (!safety.isSafe) {
    return {
      isValid: false,
      errors: [safety.error],
      data: {}
    };
  }

  const errors = [];
  const rawFullName = (body.fullName || body.name || body.studentName || '').trim();
  const fullName = stripHtmlTags(rawFullName);
  const rawMobile = body.mobileNumber || body.phone || body.contactNumber || '';
  const mobileNumber = normalizeMobileNumber(rawMobile);
  const rawEmail = body.email || '';
  const email = normalizeEmail(rawEmail);
  const password = body.password || '';
  const rawGrade = (body.classGrade || body.academicClass || body.grade || '').trim();
  const classGrade = stripHtmlTags(rawGrade);

  const rawSubjects = Array.isArray(body.subjectsNeeded || body.subjects)
    ? (body.subjectsNeeded || body.subjects)
    : (body.subject ? [body.subject] : []);
  const subjects = rawSubjects
    .map(s => stripHtmlTags(String(s).trim()))
    .filter(Boolean)
    .slice(0, 20);

  const rawLocality = (body.tuitionLocality || body.areaLocality || body.locality || body.area || '').trim();
  const areaLocality = stripHtmlTags(rawLocality);

  // Security check: Public registration must NEVER create an admin or elevated role
  if (body.role && String(body.role).toLowerCase() !== 'student') {
    errors.push('Public registration cannot create an administrator account or unauthorized role.');
  }

  // Security check: Reject client-supplied approval status
  if (body.verificationStatus && body.verificationStatus !== 'pending') {
    errors.push('Client cannot self-assign verification status.');
  }
  if (body.status && body.status !== 'pending' && body.status !== 'active') {
    errors.push('Client cannot self-assign account status.');
  }

  // Email format check
  if (email) {
    if (email.length > 255 || !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
      errors.push('Please enter a valid email address.');
    }
  }

  // Full name length check
  if (!fullName || fullName.length < 2) {
    errors.push('Full name must be at least 2 characters long.');
  } else if (fullName.length > 100) {
    errors.push('Full name must not exceed 100 characters.');
  }

  // Mobile number format check (10 digits starting with 6, 7, 8, or 9)
  if (!mobileNumber || !/^[6-9]\d{9}$/.test(mobileNumber)) {
    errors.push('A valid 10-digit mobile number is required.');
  }

  // Password requirements
  if (!password || typeof password !== 'string' || password.length < 8) {
    errors.push('Password must be at least 8 characters long.');
  } else if (password.length > 128) {
    errors.push('Password must not exceed 128 characters.');
  }

  // Class / Grade
  if (!classGrade) {
    errors.push('Academic class or grade level is required.');
  } else if (classGrade.length > 50) {
    errors.push('Academic class must not exceed 50 characters.');
  }

  // Subjects
  if (subjects.length === 0) {
    if (body.isProfileUpdate) {
      // optional in partial update
    } else if (body.tuitionLocality && !body.subjects && !body.subjectsNeeded) {
      subjects.push('General Academics');
    } else {
      errors.push('At least one required subject must be specified.');
    }
  }

  // Locality
  if (!areaLocality) {
    errors.push('Service locality is required for offline home tuition.');
  } else if (areaLocality.length > 100) {
    errors.push('Service locality must not exceed 100 characters.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: {
      fullName,
      studentName: fullName,
      parentName: stripHtmlTags((body.parentName || '').trim()).slice(0, 100),
      mobileNumber,
      contactNumber: mobileNumber,
      email,
      password,
      classGrade,
      academicClass: classGrade,
      board: stripHtmlTags((body.board || body.boardCurriculum || 'CBSE').trim()).slice(0, 50),
      subjects,
      subjectsNeeded: subjects,
      areaLocality,
      tuitionLocality: areaLocality,
      fullAddress: stripHtmlTags((body.fullAddress || body.address || '').trim()).slice(0, 255),
      preferredDays: Array.isArray(body.preferredDays) ? body.preferredDays.slice(0, 7) : [],
      preferredTimings: stripHtmlTags(body.preferredTimings || body.preferredTime || '').slice(0, 100),
      learningRequirements: stripHtmlTags(body.learningRequirements || body.learningObjectives || '').slice(0, 1000),
      remarks: stripHtmlTags(body.remarks || body.message || '').slice(0, 1000),
      budget: (body.budget || '').trim().slice(0, 50) || null,
      budgetVal: body.budgetVal && !isNaN(Number(body.budgetVal)) ? Number(body.budgetVal) : null,
      school: stripHtmlTags((body.school || '').trim()).slice(0, 100) || null
    }
  };
}

export function validateTutorRegistration(body = {}) {
  const safety = checkBodySafety(body);
  if (!safety.isSafe) {
    return {
      isValid: false,
      errors: [safety.error],
      data: {}
    };
  }

  const errors = [];
  const rawFullName = (body.fullName || body.name || '').trim();
  const fullName = stripHtmlTags(rawFullName);
  const rawMobile = body.mobileNumber || body.phone || body.contactNumber || '';
  const mobileNumber = normalizeMobileNumber(rawMobile);
  const rawEmail = body.email || '';
  const email = normalizeEmail(rawEmail);
  const password = body.password || '';
  const qualification = stripHtmlTags((body.qualification || '').trim());

  const rawSubjects = Array.isArray(body.subjectsTaught || body.subjects)
    ? (body.subjectsTaught || body.subjects)
    : (body.subject ? [body.subject] : []);
  const subjectsTaught = rawSubjects
    .map(s => stripHtmlTags(String(s).trim()))
    .filter(Boolean)
    .slice(0, 20);

  const rawClasses = Array.isArray(body.classesTaught || body.classes || body.teachingLevels)
    ? (body.classesTaught || body.classes || body.teachingLevels)
    : (body.classGrade ? [body.classGrade] : ['Class 9-10']);
  const classesTaught = rawClasses
    .map(c => stripHtmlTags(String(c).trim()))
    .filter(Boolean)
    .slice(0, 20);

  const rawAreas = Array.isArray(body.areasServed || body.preferredAreas || body.preferredLocalities || body.localityAreas)
    ? (body.areasServed || body.preferredAreas || body.preferredLocalities || body.localityAreas)
    : (body.areaLocality ? [body.areaLocality] : []);
  const areasServed = rawAreas
    .map(a => stripHtmlTags(String(a).trim()))
    .filter(Boolean)
    .slice(0, 30);

  // Security check: Public registration must NEVER create an admin or elevated role
  if (body.role && String(body.role).toLowerCase() !== 'tutor') {
    errors.push('Public registration cannot create an administrator account or unauthorized role.');
  }

  // Security check: Reject client-supplied approval status
  if (body.verificationStatus && body.verificationStatus !== 'pending') {
    errors.push('Client cannot self-assign verification status.');
  }
  if (body.status && body.status !== 'pending' && body.status !== 'active') {
    errors.push('Client cannot self-assign account status.');
  }

  // Email check
  if (email) {
    if (email.length > 255 || !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
      errors.push('Please enter a valid email address.');
    }
  }

  // Full name check
  if (!fullName || fullName.length < 2) {
    errors.push('Full name must be at least 2 characters long.');
  } else if (fullName.length > 100) {
    errors.push('Full name must not exceed 100 characters.');
  }

  // Mobile number check
  if (!mobileNumber || !/^[6-9]\d{9}$/.test(mobileNumber)) {
    errors.push('A valid 10-digit mobile number is required.');
  }

  // Password requirements
  if (!password || typeof password !== 'string' || password.length < 8) {
    errors.push('Password must be at least 8 characters long.');
  } else if (password.length > 128) {
    errors.push('Password must not exceed 128 characters.');
  }

  // Qualification
  if (!qualification) {
    errors.push('Educational qualification is required.');
  } else if (qualification.length > 100) {
    errors.push('Qualification must not exceed 100 characters.');
  }

  // Subjects
  if (subjectsTaught.length === 0) {
    errors.push('At least one subject taught must be specified.');
  }

  // Areas
  if (areasServed.length === 0) {
    errors.push('At least one service area/locality must be specified.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: {
      fullName,
      mobileNumber,
      contactNumber: mobileNumber,
      email,
      password,
      qualification,
      university: stripHtmlTags((body.university || '').trim()).slice(0, 100),
      subjectsTaught,
      classesTaught,
      experienceYears: (() => {
        const raw = body.teachingExperienceYears ?? body.experienceYears ?? body.experience;
        if (raw === undefined || raw === null || raw === '') return 0;
        if (!isNaN(Number(raw))) return Math.min(60, Math.max(0, Number(raw)));
        const str = String(raw).toLowerCase();
        if (str.includes('fresher') || str.includes('0')) return 0;
        if (str.includes('1-3')) return 2;
        if (str.includes('3-5')) return 4;
        if (str.includes('5+')) return 5;
        const m = str.match(/\d+/);
        return m ? Math.min(60, Math.max(0, parseInt(m[0], 10))) : 0;
      })(),
      experience: typeof body.experience === 'string' ? stripHtmlTags(body.experience.trim()).slice(0, 50) : '',
      teachingMode: (() => {
        const rawMode = stripHtmlTags(String(body.teachingMode || body.mode || body.preferredMode || 'Offline Home Tuition').trim());
        const lower = rawMode.toLowerCase();
        if (lower.includes('both') || (lower.includes('offline') && lower.includes('online'))) return 'Both (Offline & Online)';
        if (lower.includes('online')) return 'Online Tuition';
        return 'Offline Home Tuition';
      })(),
      languagesSpoken: Array.isArray(body.languagesSpoken || body.languages)
        ? (body.languagesSpoken || body.languages).map(l => stripHtmlTags(String(l).trim())).slice(0, 10)
        : ['English', 'Telugu'],
      areasServed,
      localityAreas: areasServed,
      preferredDays: Array.isArray(body.preferredDays || body.availableDays)
        ? (body.preferredDays || body.availableDays).slice(0, 7)
        : [],
      preferredTimeSlots: Array.isArray(body.preferredTimeSlots || body.timeSlots)
        ? (body.preferredTimeSlots || body.timeSlots).slice(0, 10)
        : [],
      expectedFeeMonthly: body.expectedFeeMonthly && !isNaN(Number(body.expectedFeeMonthly))
        ? Number(body.expectedFeeMonthly)
        : null,
      expectedFeeRange: stripHtmlTags(body.expectedFeeRange || '').slice(0, 50),
      feePerHour: !isNaN(Number(body.feePerHour)) ? Number(body.feePerHour) : 500,
      paymentScreenshot: body.paymentScreenshot || body.screenshot || null,
      paymentReference: stripHtmlTags((body.paymentReference || body.transactionReference || body.utr || '').trim()).slice(0, 100),
      registrationFee: 49.0
    }
  };
}

export function validateLogin(body = {}) {
  const safety = checkBodySafety(body);
  if (!safety.isSafe) {
    return {
      isValid: false,
      errors: [safety.error],
      data: {}
    };
  }

  const errors = [];
  const rawIdentifier = (body.identifier || body.email || body.mobileNumber || '').trim();
  const identifier = stripHtmlTags(rawIdentifier).slice(0, 255);
  const password = body.password || '';

  if (!identifier) {
    errors.push('Email address or 10-digit mobile number is required.');
  }

  if (!password || typeof password !== 'string') {
    errors.push('Password is required.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: {
      identifier,
      password
    }
  };
}
