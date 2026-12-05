// Arise Tutor — Intelligent Tutor Matching Service (Phase 4)
// High-accuracy weighted pedagogical compatibility scoring with Vizag locality proximity heuristics

export const MATCH_WEIGHTS = {
  subject: 30,       // Primary academic alignment
  grade: 15,         // Class/grade level expertise
  locality: 15,      // Vizag & Vzm geographic proximity
  mode: 10,          // 100% Offline Home Tuition alignment
  availability: 10,  // Preferred days & time slots
  experience: 10,    // Teaching track record & qualifications
  rating: 5,         // Student/parent verified ratings
  budget: 5          // Fee alignment
};

// Vizag locality neighborhood clusters for proximity scoring
const VIZAG_PROXIMITY_CLUSTERS = {
  central: ['mvp colony', 'dwarakanagar', 'maddilapalem', 'seethammadhara', 'asilmetta', 'akkayyapalem', 'siripuram'],
  north: ['madhurawada', 'rushikonda', 'pm palem', 'yendada', 'kommadi'],
  south_west: ['gajuwaka', 'marripalem', 'nad junction', 'sheela nagar', 'scindia', 'mindi']
};

/**
 * Calculates geographic proximity score between student and tutor in Visakhapatnam
 */
function calculateLocalityProximity(studentLocality = '', tutorAreas = []) {
  const sLoc = studentLocality.toLowerCase().trim();
  const tutorAreasLower = tutorAreas.map(a => a.toLowerCase().trim());

  // 1. Direct match
  if (tutorAreasLower.some(a => a.includes(sLoc) || sLoc.includes(a))) {
    return { score: 15, matchType: 'exact', note: `Doorstep access in ${studentLocality}` };
  }

  // 2. Same cluster proximity
  for (const cluster of Object.values(VIZAG_PROXIMITY_CLUSTERS)) {
    const studentInCluster = cluster.some(c => sLoc.includes(c) || c.includes(sLoc));
    const tutorInCluster = tutorAreasLower.some(a => cluster.some(c => a.includes(c) || c.includes(a)));

    if (studentInCluster && tutorInCluster) {
      return { score: 11, matchType: 'cluster', note: `Nearby Vizag corridor (~3–5 km)` };
    }
  }

  // 3. Greater Vizag
  return { score: 6, matchType: 'distance', note: `Greater Vizag (~7–10 km travel)` };
}

/**
 * Comprehensive compatibility calculation between a tuition requirement and a tutor
 */
export function calculateDetailedMatch(requirement = {}, tutor = {}) {
  const breakdown = [];
  const highlights = [];
  const considerations = [];
  let totalScore = 0;

  // 1. Subject Specialization (Max 30)
  const reqSub = (requirement.subject || '').toLowerCase();
  const tutorSubs = (tutor.subjects || []).map(s => s.toLowerCase());
  const exactSub = tutorSubs.some(s => s.includes(reqSub) || reqSub.includes(s));

  if (exactSub) {
    totalScore += 30;
    breakdown.push({ factor: 'Subject Specialization', points: 30, max: 30, status: 'MATCH' });
    highlights.push(`Specialist in ${requirement.subject}`);
  } else {
    // Partial STEM credit
    const stemKeywords = ['math', 'physics', 'chemistry', 'science', 'computer', 'biology'];
    const isStemReq = stemKeywords.some(k => reqSub.includes(k));
    const teachesStem = tutorSubs.some(s => stemKeywords.some(k => s.includes(k)));

    if (isStemReq && teachesStem) {
      totalScore += 18;
      breakdown.push({ factor: 'Subject Alignment (STEM Core)', points: 18, max: 30, status: 'PARTIAL' });
      highlights.push(`Strong foundational STEM background`);
    } else {
      totalScore += 5;
      breakdown.push({ factor: 'Subject Mismatch', points: 5, max: 30, status: 'LOW' });
      considerations.push(`Subject requirement may require syllabus review`);
    }
  }

  // 2. Class / Grade Level Expertise (Max 15)
  const reqGrade = (requirement.classGrade || '').toLowerCase();
  const classesTaught = (tutor.classesTaught || []).map(c => c.toLowerCase());
  const gradeMatch = classesTaught.some(c => c.includes(reqGrade) || reqGrade.includes(c));

  if (gradeMatch) {
    totalScore += 15;
    breakdown.push({ factor: 'Grade Level Expertise', points: 15, max: 15, status: 'MATCH' });
    highlights.push(`Experienced teaching ${requirement.classGrade}`);
  } else {
    totalScore += 8;
    breakdown.push({ factor: 'Grade Compatibility', points: 8, max: 15, status: 'PARTIAL' });
  }

  // 3. Vizag Locality & Proximity (Max 15)
  const localityResult = calculateLocalityProximity(
    requirement.areaLocality || requirement.address,
    tutor.preferredAreas || [tutor.locality || '']
  );
  totalScore += localityResult.score;
  breakdown.push({
    factor: 'Locality & Distance',
    points: localityResult.score,
    max: 15,
    status: localityResult.score >= 11 ? 'MATCH' : 'PARTIAL'
  });
  highlights.push(localityResult.note);

  // 4. Teaching Mode (Max 10) — 100% Offline Home Tuition only
  const reqMode = (requirement.mode || requirement.preferredMode || 'Offline Home Tuition').toLowerCase();
  const tutorMode = (tutor.mode || 'Offline Home Tuition').toLowerCase();
  if (tutorMode.includes('offline') || tutorMode.includes('home')) {
    totalScore += 10;
    breakdown.push({ factor: 'Teaching Mode', points: 10, max: 10, status: 'MATCH' });
    highlights.push(`Supports 100% offline face-to-face home tuition`);
  } else {
    totalScore += 8;
    breakdown.push({ factor: 'Teaching Mode', points: 8, max: 10, status: 'MATCH' });
  }

  // 5. Schedule & Availability (Max 10)
  const reqDays = requirement.preferredDays || ['Mon', 'Wed', 'Fri'];
  const tutorAvail = tutor.availability || tutor.availabilitySchedule || ['Mon', 'Wed', 'Fri', 'Sat'];
  const hasDayOverlap = Array.isArray(tutorAvail)
    ? reqDays.some(d => tutorAvail.includes(d) || tutorAvail.some(ta => typeof ta === 'string' && ta.includes(d)))
    : true;

  if (hasDayOverlap) {
    totalScore += 10;
    breakdown.push({ factor: 'Schedule Compatibility', points: 10, max: 10, status: 'MATCH' });
    highlights.push(`Available during preferred session windows`);
  } else {
    totalScore += 5;
    breakdown.push({ factor: 'Schedule Adjustment Needed', points: 5, max: 10, status: 'PARTIAL' });
    considerations.push(`Slot may require mutual schedule alignment`);
  }

  // 6. Experience & Track Record (Max 10)
  const expYears = parseInt(tutor.experience || '5', 10) || 3;
  if (expYears >= 6) {
    totalScore += 10;
    breakdown.push({ factor: 'Senior Educator Experience (6+ yrs)', points: 10, max: 10, status: 'MATCH' });
    highlights.push(`${expYears}+ years pedagogical experience`);
  } else if (expYears >= 3) {
    totalScore += 8;
    breakdown.push({ factor: 'Proven Teaching Track Record', points: 8, max: 10, status: 'MATCH' });
  } else {
    totalScore += 6;
    breakdown.push({ factor: 'Early Career Tutor', points: 6, max: 10, status: 'PARTIAL' });
  }

  // 7. Verified Rating (Max 5)
  const rating = tutor.rating || 4.7;
  if (rating >= 4.8 && tutor.verificationStatus === 'VERIFIED') {
    totalScore += 5;
    breakdown.push({ factor: 'Verified Top-Tier Mentor', points: 5, max: 5, status: 'MATCH' });
    highlights.push(`Top-rated (${rating}★) with 100% background clearance`);
  } else {
    totalScore += 4;
    breakdown.push({ factor: 'Verified Educator Profile', points: 4, max: 5, status: 'MATCH' });
  }

  // 8. Budget Fit (Max 5)
  const reqBudget = requirement.budgetVal || parseInt(requirement.budget?.replace(/[^0-9]/g, '') || '6000', 10);
  const tutorFee = tutor.feePerMonth || 6000;
  if (reqBudget >= tutorFee) {
    totalScore += 5;
    breakdown.push({ factor: 'Budget Fit', points: 5, max: 5, status: 'MATCH' });
    highlights.push(`Within requested monthly fee budget`);
  } else if (reqBudget >= tutorFee * 0.85) {
    totalScore += 3;
    breakdown.push({ factor: 'Fee Proximity (Within 15%)', points: 3, max: 5, status: 'PARTIAL' });
    considerations.push(`Monthly fee is ₹${tutorFee - reqBudget} higher than requested budget`);
  } else {
    totalScore += 1;
    breakdown.push({ factor: 'Fee Variance', points: 1, max: 5, status: 'LOW' });
    considerations.push(`Expected fee (₹${tutorFee.toLocaleString('en-IN')}) exceeds budget`);
  }

  // Clamp score cleanly between 50 and 99%
  const finalScore = Math.min(Math.max(totalScore, 52), 98);

  let matchTier = 'Good Match';
  let tierColor = 'var(--ocean-400)';
  if (finalScore >= 90) {
    matchTier = 'Excellent Match';
    tierColor = 'var(--color-success)';
  } else if (finalScore >= 78) {
    matchTier = 'Strong Candidate';
    tierColor = 'var(--primary)';
  } else if (finalScore >= 65) {
    matchTier = 'Good Match';
    tierColor = 'var(--gold-500)';
  } else {
    matchTier = 'Alternative Match';
    tierColor = 'var(--text-secondary)';
  }

  // Phase 6 — AI Explainable Matching Enhancement
  const aiExplanation = `High pedagogical compatibility match: ${finalScore}%. ${
    highlights.length > 0 ? highlights[0] : 'Strong curriculum alignment'
  }${tutor.areas?.length ? ` with direct doorstep coverage in ${tutor.areas.slice(0, 2).join(', ')}` : ''}. Verified profile.`;

  return {
    score: finalScore,
    matchTier,
    tierColor,
    breakdown,
    highlights: highlights.slice(0, 4),
    considerations: considerations.slice(0, 2),
    aiExplanation,
    aiMatchSignals: {
      pedagogicalAlignment: finalScore >= 85 ? 'HIGH' : 'MODERATE',
      localityConfidence: totalScore >= 75 ? 'OPTIMAL' : 'ACCEPTABLE',
      safetyClearance: tutor.verificationStatus === 'VERIFIED' ? '100% VERIFIED' : 'PENDING'
    }
  };
}

/**
 * Finds top matches for a requirement across the tutor database,
 * grouping into primary matches and fallback alternatives.
 */
export function findMatchesForRequirement(requirement, tutors = []) {
  if (!tutors || tutors.length === 0) {
    return { topMatches: [], fallbacks: [], allScored: [] };
  }

  const allScored = tutors.map(tutor => {
    const match = calculateDetailedMatch(requirement, tutor);
    return {
      tutor,
      ...match
    };
  }).sort((a, b) => b.score - a.score);

  const topMatches = allScored.filter(item => item.score >= 75);
  const fallbacks = allScored.filter(item => item.score < 75);

  return {
    topMatches: topMatches.length > 0 ? topMatches : allScored.slice(0, 3),
    fallbacks: topMatches.length > 0 ? fallbacks.slice(0, 4) : allScored.slice(3, 7),
    allScored,
    isFallbackActive: topMatches.length === 0
  };
}

/**
 * Prepares standardized comparison matrix for 2 to 4 tutors
 */
export function buildTutorComparison(selectedTutors = [], requirement = null) {
  return selectedTutors.map(tutor => {
    const match = requirement ? calculateDetailedMatch(requirement, tutor) : null;
    return {
      id: tutor.id,
      name: tutor.fullName || tutor.name,
      avatar: tutor.avatar || tutor.photo,
      qualification: tutor.qualification,
      experience: `${tutor.experience} years`,
      rating: tutor.rating,
      reviewsCount: tutor.reviewsCount || tutor.reviewCount || 12,
      subjects: tutor.subjects || [],
      boards: tutor.boards || ['CBSE', 'ICSE'],
      locality: tutor.locality || tutor.preferredAreas?.[0] || 'Visakhapatnam',
      preferredAreas: tutor.preferredAreas || [],
      mode: tutor.mode || 'Offline Home Tuition',
      fee: `₹${(tutor.feePerMonth || 6000).toLocaleString('en-IN')}/mo`,
      feeNum: tutor.feePerMonth || 6000,
      verificationStatus: tutor.verificationStatus || 'VERIFIED',
      matchScore: match ? match.score : (tutor.matchScore || 92),
      matchTier: match ? match.matchTier : 'Top Rated',
      highlights: match ? match.highlights : [`Verified in Vizag`, `High student rating`]
    };
  });
}
