import { Scheme } from '../../types';
import { FARMER_SCHEMES } from './farmers';
import { WOMEN_SCHEMES } from './women';
import { STUDENT_SCHEMES } from './students';
import { BUSINESS_SCHEMES } from './business';
import { DIVYANG_SCHEMES } from './divyang';
import { SENIOR_SCHEMES } from './seniors';
import { HOUSING_SCHEMES } from './housing';
import { OTHER_SCHEMES } from './other';

export const ALL_SCHEMES: Scheme[] = [
  ...FARMER_SCHEMES,
  ...WOMEN_SCHEMES,
  ...STUDENT_SCHEMES,
  ...BUSINESS_SCHEMES,
  ...DIVYANG_SCHEMES,
  ...SENIOR_SCHEMES,
  ...HOUSING_SCHEMES,
  ...OTHER_SCHEMES
];

// Pre-indexed data structures for instant O(1) lookups and zero repeated array allocation
const SCHEMES_BY_ID = new Map<string, Scheme>();
const SCHEMES_BY_CATEGORY = new Map<string, Scheme[]>();
let POPULAR_SCHEMES_CACHE: Scheme[] | null = null;

ALL_SCHEMES.forEach(s => {
  SCHEMES_BY_ID.set(s.id, s);
  const list = SCHEMES_BY_CATEGORY.get(s.categoryId);
  if (list) {
    list.push(s);
  } else {
    SCHEMES_BY_CATEGORY.set(s.categoryId, [s]);
  }
});

export function getSchemesByCategory(categoryId: string): Scheme[] {
  return SCHEMES_BY_CATEGORY.get(categoryId) || [];
}

export function getSchemeById(schemeId: string): Scheme | undefined {
  return SCHEMES_BY_ID.get(schemeId);
}

export function getPopularSchemes(): Scheme[] {
  if (!POPULAR_SCHEMES_CACHE) {
    POPULAR_SCHEMES_CACHE = ALL_SCHEMES.filter(s => s.isPopular);
  }
  return POPULAR_SCHEMES_CACHE;
}

export function searchSchemes(query: string, categoryFilter?: string): Scheme[] {
  const clean = query.trim().toLowerCase();
  if (!clean) {
    return categoryFilter
      ? ALL_SCHEMES.filter(s => s.categoryId === categoryFilter)
      : ALL_SCHEMES;
  }

  // Synonym dictionary for English and Marathi search intents
  const synonymMap: Record<string, string[]> = {
    farmer: ['farmers', 'शेतकरी', 'कृषी', 'पिक', 'sheti', 'agriculture'],
    agriculture: ['farmers', 'शेतकरी', 'कृषी', 'सिंचन'],
    women: ['women', 'महिला', 'लाडकी', 'बहीण', 'स्त्री', 'कन्या'],
    student: ['students', 'विद्यार्थी', 'शिक्षण', 'शिष्यवृत्ती', 'शाळा', 'कॉलेज'],
    scholarship: ['students', 'शिष्यवृत्ती', 'महाडीबीटी', 'विद्यार्थी'],
    business: ['business', 'उद्योग', 'व्यवसाय', 'स्वयंरोजगार', 'उद्योजक'],
    loan: ['कर्ज', 'मुद्रा', 'ऋण', 'साहाय्य', 'finance', 'subsidy'],
    pension: ['पेन्शन', 'निवृत्तीवेतन', 'वयोश्री', 'श्रावणबाळ', 'seniors', 'ज्येष्ठ'],
    housing: ['housing', 'घरकुल', 'आवास', 'घर', 'म्हाडा', 'सिडको'],
    insurance: ['विमा', 'सुरक्षा', 'आरोग्य', 'आयुष्मान', 'उपचार'],
    divyang: ['divyang', 'दिव्यांग', 'अपंग', 'अंध', 'अपंगत्व'],
    senior: ['seniors', 'ज्येष्ठ', 'वृद्ध', 'वयस्क']
  };

  // Find relevant category boosts based on query words
  const matchedCategories = new Set<string>();
  for (const [key, synonyms] of Object.entries(synonymMap)) {
    if (clean.includes(key) || synonyms.some(syn => clean.includes(syn) || syn.includes(clean))) {
      if (['farmers', 'women', 'students', 'business', 'divyang', 'seniors', 'housing', 'other'].includes(key)) {
        matchedCategories.add(key);
      }
      synonyms.forEach(syn => {
        if (['farmers', 'women', 'students', 'business', 'divyang', 'seniors', 'housing', 'other'].includes(syn)) {
          matchedCategories.add(syn);
        }
      });
    }
  }

  return ALL_SCHEMES.filter(scheme => {
    if (categoryFilter && scheme.categoryId !== categoryFilter) {
      return false;
    }

    // Direct category match from search term
    if (matchedCategories.has(scheme.categoryId)) {
      return true;
    }

    return (
      scheme.name.toLowerCase().includes(clean) ||
      (scheme.englishName && scheme.englishName.toLowerCase().includes(clean)) ||
      scheme.summary.toLowerCase().includes(clean) ||
      scheme.about.toLowerCase().includes(clean) ||
      scheme.department.toLowerCase().includes(clean) ||
      scheme.officialPortalName.toLowerCase().includes(clean) ||
      scheme.tags.some(t => t.toLowerCase().includes(clean)) ||
      scheme.benefits.some(b => b.toLowerCase().includes(clean)) ||
      scheme.eligibility.some(e => e.toLowerCase().includes(clean)) ||
      scheme.documents.some(d => d.toLowerCase().includes(clean)) ||
      (scheme.keywords && scheme.keywords.some(k => k.toLowerCase().includes(clean)))
    );
  });
}
