// Arise Tutor — AI Knowledge Base & Platform Support RAG Service (Phase 6)
// Retrieves answers strictly from approved Arise Tutor platform policies and operational documentation

export const APPROVED_KNOWLEDGE_ARTICLES = [
  {
    id: 'KB-001',
    topic: 'Requesting a Home Tutor',
    keywords: ['request', 'find tutor', 'book', 'hire', 'match', 'tuition'],
    answer: 'To request a verified home tutor in Visakhapatnam:\n1. Click "Request a Home Tutor" from your Student Dashboard.\n2. Specify your student class grade, syllabus board (CBSE/ICSE/State), subject, and home locality (e.g. MVP Colony, Madhurawada).\n3. Our intelligent matching engine will identify top verified educators within 24 hours.'
  },
  {
    id: 'KB-002',
    topic: 'Rescheduling a Class',
    keywords: ['reschedule', 'change time', 'cancel class', 'timetable'],
    answer: 'To reschedule a class:\n1. Navigate to the "Classes" or "Calendar Schedule" tab in your portal.\n2. Select the scheduled session and click "Request Reschedule".\n3. Provide at least 12 hours prior notice to accommodate your educator\'s schedule.'
  },
  {
    id: 'KB-003',
    topic: 'Invoices & Payment Receipts',
    keywords: ['invoice', 'receipt', 'bill', 'payment', 'download invoice', 'gst'],
    answer: 'Every tuition payment produces an official GST invoice:\n1. Navigate to "Subscription & Billing" or "Payments".\n2. Locate your transaction and click "Download Tax Invoice (PDF)".\n3. Official 18% GST breakdown and invoice numbers are automatically included.'
  },
  {
    id: 'KB-004',
    topic: 'Refund & Substitution Policy',
    keywords: ['refund', 'money back', 'tutor replacement', 'change tutor'],
    answer: 'Arise Tutor offers a 100% Satisfaction Guarantee:\nIf you are not satisfied with your assigned educator after the first class, you may request an immediate free educator reassignment or submit a refund request from your Billing portal under our 7-day trial policy.'
  },
  {
    id: 'KB-005',
    topic: 'Educator Verification Standards',
    keywords: ['verify', 'police check', 'aadhaar', 'background', 'qualification'],
    answer: 'All Arise Tutor home tutors undergo rigorous 4-step verification:\n1. Government ID (Aadhaar/PAN) verification.\n2. University degree & academic credential check.\n3. In-person pedagogy interview and demo class evaluation.\n4. Address and police verification for safety.'
  }
];

/**
 * Searches the approved knowledge base
 */
export function queryApprovedKnowledgeBase(query = '') {
  const cleanQuery = query.toLowerCase().trim();
  const matched = APPROVED_KNOWLEDGE_ARTICLES.find(article =>
    article.keywords.some(k => cleanQuery.includes(k)) || cleanQuery.includes(article.topic.toLowerCase())
  );

  if (matched) {
    return {
      found: true,
      topic: matched.topic,
      answer: matched.answer
    };
  }

  return {
    found: false,
    answer: "I couldn't find a direct platform article for that query. For personalized assistance, you can submit a support ticket via the Support Center or reach our Visakhapatnam support desk at support@arisetutor.com."
  };
}
