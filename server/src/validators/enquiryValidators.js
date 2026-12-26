import { normalizeMobileNumber, normalizeEmail } from '../utils/cryptoUtils.js';
import { checkBodySafety, stripHtmlTags } from '../utils/sanitizeUtils.js';

export function validateEnquirySubmission(body = {}) {
  const safety = checkBodySafety(body);
  if (!safety.isSafe) {
    return {
      isValid: false,
      errors: [safety.error],
      data: {}
    };
  }

  const errors = [];
  const rawName = (body.name || body.fullName || body.studentName || '').trim();
  const studentName = stripHtmlTags(rawName);
  const rawMobile = body.mobile || body.mobileNumber || body.contactNumber || body.phone || '';
  const mobile = normalizeMobileNumber(rawMobile);
  const rawEmail = body.email || '';
  const email = normalizeEmail(rawEmail);

  const rawRole = (body.role || body.userType || 'STUDENT').toString().trim();
  const userType = (rawRole.toUpperCase() === 'TUTOR' || rawRole === 'Tutor / Educator')
    ? 'Tutor / Educator'
    : 'Student / Parent';

  const rawCity = (body.city || body.areaLocality || body.tuitionLocality || body.locality || body.area || '').trim();
  const city = stripHtmlTags(rawCity) || 'Visakhapatnam';
  const rawAddress = (body.address || body.fullAddress || body.homeAddress || '').trim();
  const address = stripHtmlTags(rawAddress).slice(0, 300);

  const rawClass = (body.classGrade || body.academicClass || body.grade || (userType === 'Tutor / Educator' ? 'School/College Level' : 'Class 10')).trim();
  const classGrade = stripHtmlTags(rawClass);

  const rawSubjects = Array.isArray(body.subjectsNeeded || body.subjects)
    ? (body.subjectsNeeded || body.subjects)
    : (body.subject ? [body.subject] : ['General Academics']);
  const subjects = rawSubjects
    .map(s => stripHtmlTags(String(s).trim()))
    .filter(Boolean)
    .slice(0, 20);

  const rawMessage = (body.message || body.userRemarks || body.remarks || body.additionalRequirements || body.learningObjectives || '').trim();
  const message = stripHtmlTags(rawMessage);

  // 1. Name validation
  if (!studentName || studentName.length < 2) {
    errors.push('Full name must be at least 2 characters long.');
  } else if (studentName.length > 100) {
    errors.push('Full name must not exceed 100 characters.');
  }

  // 2. Mobile validation (10 digits starting with 6, 7, 8, or 9)
  if (!mobile || !/^[6-9]\d{9}$/.test(mobile)) {
    errors.push('A valid 10-digit mobile number is required.');
  }

  // 3. Email validation (if provided)
  if (email) {
    if (email.length > 255 || !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
      errors.push('Please enter a valid email address.');
    }
  }

  // 4. City / Locality validation
  if (!city) {
    errors.push('City or locality is required.');
  } else if (city.length > 100) {
    errors.push('City or locality must not exceed 100 characters.');
  }

  // 5. Message / Subject Requirements length limit
  if (message.length > 1000) {
    errors.push('Subject requirements or message cannot exceed 1000 characters.');
  }

  // 6. Academic class
  if (!classGrade) {
    errors.push('Academic class or education level is required.');
  } else if (classGrade.length > 50) {
    errors.push('Academic class must not exceed 50 characters.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: {
      studentName,
      name: studentName,
      parentName: stripHtmlTags((body.parentName || '').trim()).slice(0, 100),
      contactNumber: mobile,
      mobile,
      email: email || null,
      userType,
      role: rawRole,
      city,
      areaLocality: stripHtmlTags((body.areaLocality || body.tuitionLocality || body.locality || city).trim()).slice(0, 120),
      tuitionLocality: stripHtmlTags((body.tuitionLocality || body.areaLocality || body.locality || city).trim()).slice(0, 120),
      address,
      fullAddress: address,
      isFreeDemo: Boolean(body.isFreeDemo || body.type === 'FREE_DEMO'),
      classGrade,
      academicClass: classGrade,
      board: stripHtmlTags((body.board || body.boardCurriculum || 'CBSE').trim()).slice(0, 50),
      subjects,
      subjectsNeeded: subjects,
      preferredSchedule: stripHtmlTags((body.preferredSchedule || '').trim()).slice(0, 100),
      preferredDays: Array.isArray(body.preferredDays) ? body.preferredDays.slice(0, 7) : [],
      preferredTime: stripHtmlTags((body.preferredTime || body.preferredTimings || '').trim()).slice(0, 100),
      budgetPreference: stripHtmlTags((body.budgetPreference || body.expectedMonthlyBudget || '').trim()).slice(0, 50),
      userRemarks: message,
      remarks: message,
      message
    }
  };
}
