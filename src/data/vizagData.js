// Structured Development & Presentation Data for Arise Tutor (Phase 1)
// Note: All testimonials and sample matching data are realistic fictional demo representations.

export const VIZAG_LOCALITIES = [
  {
    id: 'mvp',
    name: 'MVP Colony',
    zone: 'Central Vizag',
    description: 'Premier residential sector with high demand for CBSE, ICSE, and JEE preparation.',
    activeTutors: 42,
    popularSubjects: ['Mathematics', 'Physics', 'Chemistry'],
    featured: true
  },
  {
    id: 'dwarakanagar',
    name: 'Dwarakanagar',
    zone: 'Commercial Heart',
    description: 'Centrally connected academic and coaching corridor for high-school students.',
    activeTutors: 38,
    popularSubjects: ['Science', 'Commerce', 'Mathematics'],
    featured: true
  },
  {
    id: 'maddilapalem',
    name: 'Maddilapalem',
    zone: 'University Belt',
    description: 'Adjacent to Andhra University; vibrant student and scholar community.',
    activeTutors: 35,
    popularSubjects: ['Computer Science', 'Physics', 'Mathematics'],
    featured: true
  },
  {
    id: 'seethammadhara',
    name: 'Seethammadhara',
    zone: 'North Central',
    description: 'Established family residential neighborhood with top CBSE & State board learners.',
    activeTutors: 29,
    popularSubjects: ['Biology', 'Mathematics', 'English'],
    featured: true
  },
  {
    id: 'madhurawada',
    name: 'Madhurawada',
    zone: 'IT & Growth Corridor',
    description: 'Rapidly growing residential hub near IT SEZ with strong demand for primary & secondary tuitions.',
    activeTutors: 45,
    popularSubjects: ['Foundation STEM', 'Physics', 'Mathematics'],
    featured: true
  },
  {
    id: 'rushikonda',
    name: 'Rushikonda',
    zone: 'Coastal Tech Valley',
    description: 'Scenic academic belt home to premier institutes, Gitam University, and IT companies.',
    activeTutors: 24,
    popularSubjects: ['Computer Science', 'Mathematics', 'Chemistry'],
    featured: true
  },
  {
    id: 'pm-palem',
    name: 'PM Palem',
    zone: 'Cricket Stadium Hub',
    description: 'Family communities seeking dedicated after-school home tutors.',
    activeTutors: 27,
    popularSubjects: ['Social Studies', 'Science', 'Telugu & Hindi'],
    featured: false
  },
  {
    id: 'akkayyapalem',
    name: 'Akkayyapalem',
    zone: 'Central West',
    description: 'Active residential locality with focused board examination requirements.',
    activeTutors: 21,
    popularSubjects: ['Mathematics', 'Chemistry'],
    featured: false
  },
  {
    id: 'gajuwaka',
    name: 'Gajuwaka',
    zone: 'Industrial Hub',
    description: 'Key industrial township with aspiring students preparing for polytechnic & competitive exams.',
    activeTutors: 33,
    popularSubjects: ['Mathematics', 'Physics', 'AP EAPCET'],
    featured: true
  },
  {
    id: 'yendada',
    name: 'Yendada',
    zone: 'Beach Road Corridor',
    description: 'Peaceful residential communities along the coastline.',
    activeTutors: 18,
    popularSubjects: ['English', 'Science', 'Mathematics'],
    featured: false
  },
  {
    id: 'kommadi',
    name: 'Kommadi',
    zone: 'Greater North Vizag',
    description: 'Growing student suburban corridor near engineering colleges.',
    activeTutors: 19,
    popularSubjects: ['Mathematics', 'Physics'],
    featured: false
  }
];

export const TRUST_INDICATORS = [
  {
    id: 'verified',
    title: 'Verified Tutor Profiles',
    description: 'Rigorous 4-step background check, degree verification, and teaching demo audit for every tutor.',
    icon: 'ShieldCheck'
  },
  {
    id: 'personalized',
    title: 'Personalized Matching',
    description: 'Smart compatibility matching based on curriculum board, student learning style, and locality.',
    icon: 'Target'
  },
  {
    id: 'one-on-one',
    title: 'One-to-One Attention',
    description: '100% dedicated focus on your child with zero classroom distractions or peer pressure.',
    icon: 'UserCheck'
  },
  {
    id: 'progress',
    title: 'Progress Tracking',
    description: 'Measurable milestone tracking, periodic chapter assessments, and transparent parent updates.',
    icon: 'TrendingUp'
  },
  {
    id: 'flexible',
    title: 'Flexible Scheduling',
    description: 'Classes tailored around your school timetable and extracurricular commitments.',
    icon: 'Clock'
  },
  {
    id: 'communication',
    title: 'Transparent Communication',
    description: 'Direct coordination between parent, student, and educator with no intermediary delay.',
    icon: 'MessageSquare'
  },
  {
    id: 'support',
    title: 'Dedicated Local Support',
    description: 'Vizag-based academic counselors ready to assist with tutor replacements and curriculum guidance.',
    icon: 'Headphones'
  },
  {
    id: 'network',
    title: 'Local Tutor Network',
    description: 'Verified educators living right in your neighborhood for punctual, reliable home visits.',
    icon: 'MapPin'
  }
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Tell Us What You Need',
    subtitle: 'Define Your Requirements',
    description: 'Share your child\'s grade, curriculum board (CBSE, ICSE, State), target subjects, schedule preferences, and academic goals.',
    details: ['Class & Board Selection', 'Specific Subject Needs', 'Preferred Timings & Days', 'Target Exam Benchmarks'],
    icon: 'FileText'
  },
  {
    step: '02',
    title: 'Discover Suitable Tutors',
    subtitle: 'Smart Compatibility Matching',
    description: 'Our system analyzes verified educators in your Vizag neighborhood to present high-compatibility tutor matches.',
    details: ['High Match Score ranking', 'Verified credentials & bio', 'Locality proximity check', 'Demonstrated subject mastery'],
    icon: 'Sparkles'
  },
  {
    step: '03',
    title: 'Choose Your Tutor',
    subtitle: 'Review & Confirm',
    description: 'Evaluate qualifications, teaching experience, and parent reviews. Connect for an initial diagnostic trial session.',
    details: ['Transparent qualifications', 'Review teaching approach', '1-on-1 diagnostic interaction', 'Zero upfront obligation'],
    icon: 'UserCheck'
  },
  {
    step: '04',
    title: 'Start Learning & Achieve',
    subtitle: 'Personalized Classes Begin',
    description: 'Begin structured home sessions with regular topic assessments, attendance logging, and clear milestone progress tracking.',
    details: ['Structured weekly schedule', 'Concept-first clarity', 'Continuous parent reports', 'Guaranteed tutor replacement'],
    icon: 'GraduationCap'
  }
];

// No fake or sample tutor profiles or fake testimonials per Phase 2 mandatory requirement.
export const SMART_MATCH_DEMO = {
  sampleRequirement: null,
  matchedTutors: []
};

export const SUBJECTS_LIST = [
  { id: 'math', name: 'Mathematics', desc: 'Algebra, Geometry, Calculus, Trigonometry & Olympiad Math', icon: 'Calculator', category: 'STEM', count: 'Offline Home Tuition' },
  { id: 'physics', name: 'Physics', desc: 'Mechanics, Electromagnetism, Optics & Experimental Concepts', icon: 'Atom', category: 'STEM', count: 'Offline Home Tuition' },
  { id: 'chemistry', name: 'Chemistry', desc: 'Organic, Inorganic & Physical Chemistry reactions and equations', icon: 'FlaskConical', category: 'STEM', count: 'Offline Home Tuition' },
  { id: 'biology', name: 'Biology', desc: 'Botany, Zoology, Human Anatomy & NEET Medical foundation', icon: 'Dna', category: 'STEM', count: 'Offline Home Tuition' },
  { id: 'general-science', name: 'General Science', desc: 'Integrated science for middle school grades 6 to 8', icon: 'Microscope', category: 'STEM', count: 'Offline Home Tuition' },
  { id: 'english', name: 'English Language & Lit', desc: 'Grammar mastery, creative writing, comprehension & literature', icon: 'BookOpen', category: 'Languages', count: 'Offline Home Tuition' },
  { id: 'telugu', name: 'Telugu', desc: 'Mother tongue instruction, grammar (Vyakaranam) & literature', icon: 'Languages', category: 'Languages', count: 'Offline Home Tuition' },
  { id: 'hindi', name: 'Hindi', desc: 'Spoken, reading, writing & CBSE/State curriculum Hindi', icon: 'PenTool', category: 'Languages', count: 'Offline Home Tuition' },
  { id: 'social', name: 'Social Studies', desc: 'History, Civics, Geography, Economics with map-work drills', icon: 'Globe', category: 'Humanities', count: 'Offline Home Tuition' },
  { id: 'cs', name: 'Computer Science & AI', desc: 'Python, Java, C++, Scratch coding and CBSE CS projects', icon: 'Code', category: 'Technology', count: 'Offline Home Tuition' },
  { id: 'jee', name: 'IIT-JEE Preparation', desc: 'Advanced problem drills for JEE Main & Advanced aspirants', icon: 'Award', category: 'Competitive', count: 'Offline Home Tuition' },
  { id: 'neet', name: 'NEET Foundation', desc: 'Targeted medical entrance training for Biology, Physics & Chemistry', icon: 'HeartPulse', category: 'Competitive', count: 'Offline Home Tuition' },
  { id: 'eapcet', name: 'AP EAPCET', desc: 'Andhra Pradesh engineering entrance exam focused syllabus coaching', icon: 'Target', category: 'Competitive', count: 'Offline Home Tuition' }
];

export const DEMO_TESTIMONIALS = [];

export const FAQ_DATA = [
  {
    q: "How does home tuition through Arise Tutor work?",
    a: "You submit your academic requirements (class, subjects, board, preferred schedule, and goals). Our smart matching engine identifies top-rated, background-checked educators living nearby in Visakhapatnam. You review their profile, conduct an initial interaction, and confirm classes directly at your residence."
  },
  {
    q: "How are tutors verified and vetted in Visakhapatnam?",
    a: "Every tutor undergoes our strict 4-tier Trust Protocol: 1) Aadhaar / Government photo identity verification, 2) Academic degree certificate audit from accredited universities, 3) Residential address proof verification in Vizag, and 4) Teaching demonstration review. Only candidates meeting our standards receive the Verified Educator badge."
  },
  {
    q: "Can I choose my preferred days and class timings?",
    a: "Yes, completely! When requesting tuition, you specify your preferred days (e.g. Mon-Wed-Fri or weekends) and convenient time slots (e.g. 5:30 PM - 7:00 PM). We match you with tutors whose existing schedules align with your convenience."
  },
  {
    q: "What curriculum boards do your tutors support?",
    a: "Our network covers CBSE, ICSE, Andhra Pradesh State Board (SSC & Intermediate), IB (International Baccalaureate), and Cambridge (IGCSE) syllabi across all grades from Class 1 through Class 12."
  },
  {
    q: "What if my child is not satisfied with the assigned tutor?",
    a: "We offer a 100% Satisfaction Guarantee. If after the first class or trial session you feel the pedagogical match isn't ideal, our Vizag academic support team will re-match you with an alternative top-ranked tutor at zero replacement cost."
  },
  {
    q: "Which areas in Visakhapatnam do you cover?",
    a: "We actively serve all major residential hubs across Visakhapatnam, including MVP Colony, Dwarakanagar, Maddilapalem, Seethammadhara, Akkayyapalem, Madhurawada, Rushikonda, PM Palem, Yendada, Gajuwaka, Kommadi, and Marripalem."
  },
  {
    q: "Can qualified educators apply to join Arise Tutor?",
    a: "Yes! Qualified teachers, postgraduates, and subject specialists with proven pedagogical experience and integrity are invited to apply via our 'Become a Tutor' portal. Our team will contact you for credential verification."
  },
  {
    q: "How does pricing work for home tuition?",
    a: "Tuition fees depend on the student's grade, curriculum board, subject difficulty, and frequency of weekly classes. Pricing is completely transparent with no hidden brokerage fees."
  },
  {
    q: "How do parents track student progress and attendance?",
    a: "Every tuition is tied to measurable learning objectives. Tutors log topics completed and attendance after every session, and parents receive structured milestone progress updates so you always know where your child stands."
  }
];
