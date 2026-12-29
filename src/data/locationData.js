/**
 * ARISE HOME TUITIONS — LOCATION HIERARCHY & SERVICE AREAS
 * Primary Focus: Visakhapatnam & Vizianagaram (Andhra Pradesh)
 *
 * Configurable location structure enabling dynamic admin area management,
 * postal/subzone grouping, and location-based home tuition matching.
 */

export const INITIAL_CITIES = [
  {
    id: "vizag",
    name: "Visakhapatnam",
    shortName: "Vizag",
    state: "Andhra Pradesh",
    isActive: true,
    isPopular: true,
    displayOrder: 1,
    tagline: "The City of Destiny — Coastal Learning Hub"
  },
  {
    id: "vzm",
    name: "Vizianagaram",
    shortName: "Vizianagaram",
    state: "Andhra Pradesh",
    isActive: true,
    isPopular: true,
    displayOrder: 2,
    tagline: "The City of Music & Heritage — Growing Academic Center"
  }
];

export const INITIAL_AREAS = [
  // ─── VISAKHAPATNAM AREAS ───────────────────────────────────────────
  {
    id: "area-vskp-01",
    cityId: "vizag",
    name: "Madhurawada",
    zone: "North Corridor / IT Hub",
    pincode: "530048",
    isActive: true,
    isPopular: true,
    displayOrder: 1,
    landmarks: "Near Car Shed, Mithilapuri Colony, Hill Top"
  },
  {
    id: "area-vskp-02",
    cityId: "vizag",
    name: "PM Palem",
    zone: "North Vizag",
    pincode: "530041",
    isActive: true,
    isPopular: true,
    displayOrder: 2,
    landmarks: "ACA-VDCA Cricket Stadium, Law College Road"
  },
  {
    id: "area-vskp-03",
    cityId: "vizag",
    name: "MVP Colony",
    zone: "Central Vizag",
    pincode: "530017",
    isActive: true,
    isPopular: true,
    displayOrder: 3,
    landmarks: "Sector 1 to 12, AS Raja College, Rythu Bazaar"
  },
  {
    id: "area-vskp-04",
    cityId: "vizag",
    name: "Seethammadhara",
    zone: "North Central",
    pincode: "530013",
    isActive: true,
    isPopular: true,
    displayOrder: 4,
    landmarks: "HB Colony, Balayya Sastri Layout"
  },
  {
    id: "area-vskp-05",
    cityId: "vizag",
    name: "Akkayyapalem",
    zone: "Central West",
    pincode: "530016",
    isActive: true,
    isPopular: false,
    displayOrder: 5,
    landmarks: "Srinagar, Port Stadium Road"
  },
  {
    id: "area-vskp-06",
    cityId: "vizag",
    name: "Dwarakanagar",
    zone: "Commercial Heart",
    pincode: "530016",
    isActive: true,
    isPopular: true,
    displayOrder: 6,
    landmarks: "Diamond Park, RTC Complex Junction"
  },
  {
    id: "area-vskp-07",
    cityId: "vizag",
    name: "Gajuwaka",
    zone: "South Vizag / Industrial Hub",
    pincode: "530026",
    isActive: true,
    isPopular: true,
    displayOrder: 7,
    landmarks: "BHPV, Srinagar, Old Gajuwaka Junction"
  },
  {
    id: "area-vskp-08",
    cityId: "vizag",
    name: "NAD Junction",
    zone: "West Vizag",
    pincode: "530009",
    isActive: true,
    isPopular: true,
    displayOrder: 8,
    landmarks: "NAD Flyover, Kancharapalem Road, Airport Highway"
  },
  {
    id: "area-vskp-09",
    cityId: "vizag",
    name: "Kurmannapalem",
    zone: "South Vizag / Steel Plant",
    pincode: "530046",
    isActive: true,
    isPopular: false,
    displayOrder: 9,
    landmarks: "Visakhapatnam Steel Plant Sector 1-10"
  },
  {
    id: "area-vskp-10",
    cityId: "vizag",
    name: "Sujatha Nagar",
    zone: "Pendurthi Corridor",
    pincode: "530051",
    isActive: true,
    isPopular: false,
    displayOrder: 10,
    landmarks: "Chintalavalasa Road, Pendurthi Junction"
  },
  {
    id: "area-vskp-11",
    cityId: "vizag",
    name: "Yendada",
    zone: "Coastal Beach Road",
    pincode: "530045",
    isActive: true,
    isPopular: true,
    displayOrder: 11,
    landmarks: "GITAM University Road, Sagarnagar"
  },
  {
    id: "area-vskp-12",
    cityId: "vizag",
    name: "Rushikonda",
    zone: "Coastal Tech Valley",
    pincode: "530045",
    isActive: true,
    isPopular: true,
    displayOrder: 12,
    landmarks: "IT SEZ, Beach Road, Gayathri Vidya Parishad"
  },
  {
    id: "area-vskp-13",
    cityId: "vizag",
    name: "Maddilapalem",
    zone: "University Belt",
    pincode: "530003",
    isActive: true,
    isPopular: true,
    displayOrder: 13,
    landmarks: "Andhra University Engineering Campus, CMR Central"
  },

  // ─── VIZIANAGARAM AREAS ───────────────────────────────────────────
  {
    id: "area-vzm-01",
    cityId: "vzm",
    name: "Vizianagaram City (Main)",
    zone: "Central Heritage Area",
    pincode: "535001",
    isActive: true,
    isPopular: true,
    displayOrder: 14,
    landmarks: "Fort Road, Clock Tower, Mansas Circle"
  },
  {
    id: "area-vzm-02",
    cityId: "vzm",
    name: "Phool Bagh",
    zone: "Prime Residential Area",
    pincode: "535002",
    isActive: true,
    isPopular: true,
    displayOrder: 15,
    landmarks: "Phool Bagh Colony, Collectorate Road"
  },
  {
    id: "area-vzm-03",
    cityId: "vzm",
    name: "Cantonment",
    zone: "North Vizianagaram",
    pincode: "535003",
    isActive: true,
    isPopular: true,
    displayOrder: 16,
    landmarks: "St. Joseph's Road, Military Camp Area"
  },
  {
    id: "area-vzm-04",
    cityId: "vzm",
    name: "Ayyannapeta",
    zone: "Academic & Tech Corridor",
    pincode: "535003",
    isActive: true,
    isPopular: true,
    displayOrder: 17,
    landmarks: "JNTU-GV Campus Road, Engineering College Hub"
  },
  {
    id: "area-vzm-05",
    cityId: "vzm",
    name: "Ring Road",
    zone: "Commercial Belt",
    pincode: "535004",
    isActive: true,
    isPopular: false,
    displayOrder: 18,
    landmarks: "Bypass Junction, Balaji Nagar"
  },
  {
    id: "area-vzm-06",
    cityId: "vzm",
    name: "Dharmapuri",
    zone: "South Vizianagaram",
    pincode: "535002",
    isActive: true,
    isPopular: false,
    displayOrder: 19,
    landmarks: "RTC Complex Road, Pradeep Nagar"
  },
  {
    id: "area-vzm-07",
    cityId: "vzm",
    name: "VT Agraharam",
    zone: "Suburban East",
    pincode: "535004",
    isActive: true,
    isPopular: false,
    displayOrder: 20,
    landmarks: "Near University Road, Railway Crossing"
  }
];

export const INITIAL_SUBJECTS = [
  {
    id: "subj-01",
    name: "Mathematics",
    category: "School & Intermediate",
    iconName: "Calculator",
    classes: ["Class 1-5", "Class 6-8", "Class 9-10 (CBSE/ICSE)", "Class 11-12 (MPC)", "IIT-JEE"],
    isActive: true,
    isPopular: true,
    displayOrder: 1
  },
  {
    id: "subj-02",
    name: "Physics",
    category: "Science & Engineering",
    iconName: "Atom",
    classes: ["Class 8", "Class 9-10", "Class 11-12", "JEE / NEET"],
    isActive: true,
    isPopular: true,
    displayOrder: 2
  },
  {
    id: "subj-03",
    name: "Chemistry",
    category: "Science & Medical",
    iconName: "FlaskConical",
    classes: ["Class 8", "Class 9-10", "Class 11-12", "NEET / EAMCET"],
    isActive: true,
    isPopular: true,
    displayOrder: 3
  },
  {
    id: "subj-04",
    name: "Biology",
    category: "Medical & Life Sciences",
    iconName: "Dna",
    classes: ["Class 8", "Class 9-10", "Class 11-12 (BiPC)", "NEET Foundation"],
    isActive: true,
    isPopular: true,
    displayOrder: 4
  },
  {
    id: "subj-05",
    name: "English",
    category: "Languages & Humanities",
    iconName: "BookOpen",
    classes: ["Class 1-5", "Class 6-8", "Class 9-10", "Class 11-12", "Spoken English"],
    isActive: true,
    isPopular: true,
    displayOrder: 5
  },
  {
    id: "subj-06",
    name: "Telugu",
    category: "Languages",
    iconName: "Languages",
    classes: ["Class 1-5", "Class 6-8", "Class 9-10 (SSC/CBSE 2nd Lang)"],
    isActive: true,
    isPopular: true,
    displayOrder: 6
  },
  {
    id: "subj-07",
    name: "Social Studies",
    category: "Humanities",
    iconName: "Globe2",
    classes: ["Class 6-8", "Class 9-10 (History, Civics, Geography, Economics)"],
    isActive: true,
    isPopular: false,
    displayOrder: 7
  },
  {
    id: "subj-08",
    name: "Computer Science",
    category: "Technology",
    iconName: "Code",
    classes: ["Class 6-10 (Basics/Python)", "Class 11-12 (CS / IP)", "Data Structures"],
    isActive: true,
    isPopular: true,
    displayOrder: 8
  },
  {
    id: "subj-09",
    name: "Commerce & Accountancy",
    category: "Commerce Stream",
    iconName: "Receipt",
    classes: ["Class 11-12 (MEC / CEC)", "CA Foundation"],
    isActive: true,
    isPopular: false,
    displayOrder: 9
  }
];

export const STUDENT_CLASS_OPTIONS = [
  "UKG",
  "Class 1",
  "Class 2",
  "Class 3",
  "Class 4",
  "Class 5",
  "Class 6",
  "Class 7",
  "Class 8",
  "Class 9",
  "Class 10",
  "Class 11 (Intermediate +1)",
  "Class 12 (Intermediate +2)",
  "Competitive Exams (IIT-JEE / NEET / AP EAPCET)",
  "Competitive Exams (Foundation / Olympiad / Sainik / Navodaya)",
  "Competitive Exams (SSC / Banking / Govt Exams)"
];

export const INITIAL_CLASSES_LIST = [
  "UKG (Pre-Primary)",
  "Class 1 - 5 (Primary Foundational)",
  "Class 6 - 8 (Middle School)",
  "Class 9 (CBSE / ICSE / State)",
  "Class 10 (Board Exam Special)",
  "Class 11 (Intermediate / +1)",
  "Class 12 (Intermediate / +2)",
  "Competitive Exams (IIT-JEE / NEET / EAPCET / Foundation)"
];

export const INITIAL_EDUCATION_LEVELS = [
  { id: "lvl-00", name: "Pre-Primary (UKG)", description: "Early childhood phonics, numbers, handwriting, and school readiness (UKG)", isActive: true, displayOrder: 0 },
  { id: "lvl-01", name: "Primary school", description: "Foundational literacy, numeracy, and environmental science (Class 1 to 5)", isActive: true, displayOrder: 1 },
  { id: "lvl-02", name: "Middle school", description: "Core concepts in science, mathematics, and social studies (Class 6 to 8)", isActive: true, displayOrder: 2 },
  { id: "lvl-03", name: "High school", description: "Secondary foundational learning and concept building (Class 9)", isActive: true, displayOrder: 3 },
  { id: "lvl-04", name: "Secondary education", description: "Board exam preparation (Class 10 CBSE, ICSE, SSC)", isActive: true, displayOrder: 4 },
  { id: "lvl-05", name: "Intermediate", description: "+1 & +2 Higher Secondary education (MPC, BiPC, MEC, CEC)", isActive: true, displayOrder: 5 },
  { id: "lvl-06", name: "Undergraduate", description: "College & university degree courses (B.Tech, B.Sc, B.Com, BBA)", isActive: true, displayOrder: 6 },
  { id: "lvl-07", name: "Postgraduate", description: "Advanced graduate studies (M.Sc, M.Tech, M.Com, MBA)", isActive: true, displayOrder: 7 },
  { id: "lvl-08", name: "Competitive & Entrance Exams", description: "IIT-JEE, NEET, AP EAPCET, Olympiads, Sainik, and national competitive tests", isActive: true, displayOrder: 8 },
  { id: "lvl-09", name: "Advanced academic learning", description: "Specialized analytical training, research, and advanced academic topics", isActive: true, displayOrder: 9 }
];

export const getAreasByCity = (cityId, areas = INITIAL_AREAS) => {
  return areas.filter(a => a.cityId === cityId && a.isActive !== false);
};

