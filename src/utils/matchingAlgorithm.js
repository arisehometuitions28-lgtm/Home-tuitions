/**
 * ARISE HOME TUITIONS — Matching Algorithm Engine
 * Evaluates compatibility between a Tuition Request and a Tutor profile
 */

export function calculateMatchScore(request = {}, tutor = {}) {
  let score = 0;
  const breakdown = [];

  const tutorSubjects = Array.isArray(tutor.subjects) ? tutor.subjects : (Array.isArray(tutor.subjectsTaught) ? tutor.subjectsTaught : []);
  const tutorClasses = Array.isArray(tutor.classesTaught) ? tutor.classesTaught : [];
  const tutorBoards = Array.isArray(tutor.boards) ? tutor.boards : ['CBSE', 'State Board'];
  const tutorAreas = Array.isArray(tutor.preferredAreas) ? tutor.preferredAreas : (Array.isArray(tutor.areasServed) ? tutor.areasServed : []);

  // 1. Subject match (Max 35 points)
  const reqSubject = (request.subject || (Array.isArray(request.subjects) ? request.subjects.join(', ') : "") || "").toLowerCase();
  const teachesSubject = tutorSubjects.some(s => s.toLowerCase().includes(reqSubject) || reqSubject.includes(s.toLowerCase()));
  if (teachesSubject) {
    score += 35;
    breakdown.push({ criteria: "Subject Specialization", points: 35, max: 35, match: true });
  } else {
    if (["mathematics", "physics", "chemistry", "science"].some(s => reqSubject.includes(s)) &&
        tutorSubjects.some(s => ["mathematics", "physics", "chemistry", "science"].includes(s.toLowerCase()))) {
      score += 20;
      breakdown.push({ criteria: "Subject (Related STEM field)", points: 20, max: 35, match: true });
    } else {
      breakdown.push({ criteria: "Subject Mismatch", points: 0, max: 35, match: false });
    }
  }

  // 2. Class/Grade Match (Max 20 points)
  const reqGrade = (request.classGrade || request.academicClass || "").toLowerCase();
  const teachesGrade = tutorClasses.some(c => c.toLowerCase().includes(reqGrade) || reqGrade.includes(c.toLowerCase()));
  if (teachesGrade || tutorClasses.length === 0) {
    score += 20;
    breakdown.push({ criteria: "Grade / Class Level", points: 20, max: 20, match: true });
  } else {
    breakdown.push({ criteria: "Grade Compatibility", points: 5, max: 20, match: false });
    score += 5;
  }

  // 3. Board Match (Max 15 points)
  const reqBoard = (request.board || "CBSE").toLowerCase();
  const teachesBoard = tutorBoards.some(b => reqBoard.includes(b.toLowerCase()) || b.toLowerCase().includes(reqBoard));
  if (teachesBoard) {
    score += 15;
    breakdown.push({ criteria: "Curriculum Board", points: 15, max: 15, match: true });
  } else {
    score += 5;
    breakdown.push({ criteria: "Curriculum Board", points: 5, max: 15, match: false });
  }

  // 4. Neighborhood & Offline Home Locality Match (Max 15 points)
  const reqArea = (request.areaLocality || request.tuitionLocality || "").toLowerCase();
  const inArea = tutorAreas.some(a => reqArea.includes(a.toLowerCase()) || a.toLowerCase().includes(reqArea));
  if (inArea || tutorAreas.length === 0) {
    score += 15;
    breakdown.push({ criteria: "Neighborhood Coverage", points: 15, max: 15, match: true });
  } else {
    score += 8;
    breakdown.push({ criteria: "Nearby Locality Reach", points: 8, max: 15, match: false });
  }

  // 5. Budget Compatibility (Max 10 points)
  const reqBudget = request.budgetVal || 6000;
  const tutorFee = tutor.feePerMonth || tutor.expectedFeeMonthly || 6000;
  if (reqBudget >= tutorFee) {
    score += 10;
    breakdown.push({ criteria: "Budget Fit", points: 10, max: 10, match: true });
  } else if (reqBudget >= tutorFee * 0.8) {
    score += 7;
    breakdown.push({ criteria: "Budget Within 20%", points: 7, max: 10, match: true });
  } else {
    score += 3;
    breakdown.push({ criteria: "Budget Below Expected Fee", points: 3, max: 10, match: false });
  }

  // 6. Experience & Verification (Max 5 points)
  const isVerified = (tutor.verificationStatus || '').toUpperCase() === "VERIFIED" || (tutor.status || '').toUpperCase() === 'APPROVED';
  if (isVerified && (tutor.rating || 5.0) >= 4.8) {
    score += 5;
    breakdown.push({ criteria: "Verified Top Tutor (Rating 4.8+)", points: 5, max: 5, match: true });
  } else {
    score += 3;
    breakdown.push({ criteria: "Tutor Credentials", points: 3, max: 5, match: true });
  }

  const finalScore = Math.min(Math.max(score, 45), 98);

  return {
    score: finalScore,
    breakdown,
    recommendationLevel: finalScore >= 90 ? "Excellent Match" : finalScore >= 75 ? "Strong Candidate" : "Moderate Match"
  };
}
