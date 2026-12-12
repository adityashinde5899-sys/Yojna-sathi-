export interface FormFieldGuide {
  field: string;
  instruction: string;
}

export interface DocumentUploadGuide {
  docName: string;
  formatAndSize?: string;
  tip?: string;
}

export interface SchemeStep {
  stepNumber: number;
  title: string;
  instruction: string;
  tip?: string;
}

export interface Scheme {
  id: string;
  name: string;
  englishName?: string;
  categoryId: string;
  level: 'केंद्र शासन' | 'महाराष्ट्र शासन' | 'केंद्र व राज्य शासन';
  department: string;
  tags: string[];
  summary: string;
  about: string; // A. योजना काय आहे?
  purpose?: string; // कशासाठी आहे व सरकारचा मुख्य उद्देश
  targetAudience?: string; // कोणासाठी आहे व योजनेचा उपयोग
  benefits: string[]; // B. मुख्य फायदे
  eligibility: string[]; // C. पात्रता
  documents: string[]; // D. आवश्यक कागदपत्रे
  // E. ⭐ घरबसल्या अर्ज कसा करायचा?
  isOnlineApplicationAvailable?: boolean; // घरबसल्या अधिकृत online self-application उपलब्ध आहे का?
  isApplicationClosed?: boolean; // अर्ज सध्या बंद आहेत का?
  offlineApplicationMethod?: string; // जर online self-application उपलब्ध नसेल तर अधिकृत पद्धत
  portalWorkflowSteps?: string[]; // ही लिंक उघडल्यानंतर पुढे काय करायचे?
  formGuidance?: FormFieldGuide[]; // STEP 4: FORM कसा भरायचा ("इथे काय भरायचे?")
  documentUploadGuidance?: DocumentUploadGuide[]; // STEP 5: DOCUMENT UPLOAD
  preSubmitChecklist?: string[]; // STEP 6: FORM तपासा
  howToApplySteps: SchemeStep[];
  officialPortalName: string;
  officialUrl: string;
  helpline: string;
  applicationFee?: string;
  beneficiaryType?: string;
  isPopular?: boolean;
  applicationPreparationChecklist?: string[];
  commonMistakesToAvoid?: string[];
  lastVerified?: string;
  statusTrackingGuidance?: string; // STEP 9: APPLICATION STATUS
  keywords?: string[];
}

export interface Category {
  id: string;
  name: string;
  englishName: string;
  icon: string;
  accentColor: string;
  badgeBg: string;
  badgeText: string;
  description: string;
  schemeCount?: number;
}

export type ViewMode = 'home' | 'category' | 'scheme-detail' | 'saved' | 'guide';
