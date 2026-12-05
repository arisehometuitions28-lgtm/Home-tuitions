// Arise Tutor — AI Teaching Assistant & Lesson Planner Service (Phase 6)
// Provides educator-first tools for structured lesson planning and student progress summarization

export function generateStructuredLessonPlan({
  subject = 'Mathematics',
  grade = 'Class 10',
  topic = 'Quadratic Equations & Frustum Calculations',
  durationMinutes = 90,
  objective = 'Derive the quadratic formula and apply to real-world rate problems'
}) {
  return {
    id: `LP-${Date.now()}`,
    subject,
    grade,
    topic,
    durationMinutes,
    targetObjective: objective,
    createdAt: new Date().toISOString(),
    status: 'DRAFT',
    sections: [
      {
        partNumber: 1,
        title: 'Lesson Objective & Alignment',
        durationMinutes: 5,
        content: `State primary objective clearly: ${objective}. Connect directly with NCERT/CBSE Class 10 Board exam weightage (5–7 marks).`
      },
      {
        partNumber: 2,
        title: 'Warm-up & Prior Knowledge Diagnostic',
        durationMinutes: 10,
        content: `Check understanding of standard form $ax^2 + bx + c = 0$. Ask student to identify coefficients $a, b, c$ for 3 rapid examples. Review factorization methods.`
      },
      {
        partNumber: 3,
        title: 'Core Concept Explanation & Derivation',
        durationMinutes: 25,
        content: `Walk through completing the square method to arrive at $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$. Explain physical intuition behind the discriminant $D$.`
      },
      {
        partNumber: 4,
        title: 'Guided Worked Examples',
        durationMinutes: 20,
        content: `Solve 2 standard numerical problems together on paper. Highlight common sign errors when $b$ is negative, e.g. $-(-4) = +4$.`
      },
      {
        partNumber: 5,
        title: 'Independent Student Practice',
        durationMinutes: 15,
        content: `Have student solve 2 word problems (speed/distance and area problems) independently while tutor observes reasoning step-by-step.`
      },
      {
        partNumber: 6,
        title: 'Exit Diagnostic & Misconception Check',
        durationMinutes: 10,
        content: `Ask student to explain when coincident roots occur and how the discriminant relates to the parabola's vertex.`
      },
      {
        partNumber: 7,
        title: 'Targeted Homework Assignment',
        durationMinutes: 5,
        content: `Assign Exercise 4.3 (Problems 1, 3, 7) and 1 past CBSE board question for next session review.`
      }
    ]
  };
}

/**
 * Summarizes student learning trajectory for a tutor before a class
 */
export function generateStudentTutorBrief({
  student,
  tuition,
  classes = [],
  objectives = [],
  quizAttempts = []
}) {
  const studentClasses = classes.filter(c => c.studentId === student.id);
  const studentObjectives = objectives.filter(o => o.studentId === student.id);
  const completed = studentClasses.filter(c => c.status === 'COMPLETED').length;

  return {
    studentName: student.name || 'Student',
    grade: student.classGrade || 'Class 10',
    board: student.board || 'CBSE',
    completedSessions: completed,
    activeObjectives: studentObjectives.map(o => `${o.title} (${o.progress}%)`),
    tutorRecommendations: [
      'Focus the upcoming session on word problems where students often struggle with setting up equations.',
      'Acknowledge strong consistency in attendance and homework submission to reinforce motivation.',
      'Spend 10 minutes at the start reviewing previous quiz errors.'
    ],
    generatedAt: new Date().toISOString()
  };
}
