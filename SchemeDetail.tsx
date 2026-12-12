import React, { useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Share2,
  Printer,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Phone,
  Check,
  Sparkles,
  Info,
  Building,
  Clock,
  Copy,
  AlertCircle,
  Smartphone,
  CreditCard,
  Camera,
  Wifi,
  FileCheck,
  ChevronRight,
  ArrowDown,
  HelpCircle,
  Send,
  Download,
  SearchCheck,
  AlertTriangle
} from 'lucide-react';
import { Scheme } from '../types';

interface SchemeDetailProps {
  scheme: Scheme;
  onBack: () => void;
  isBookmarked: boolean;
  onToggleBookmark: (schemeId: string, e: React.MouseEvent) => void;
}

const DEFAULT_PREPARATION_CHECKLIST = [
  'चालू मोबाईल नंबर (Aadhaar सोबत लिंक असलेला आणि SMS साठी सुरू असलेला)',
  'बँक खाते (Aadhaar Seeded / DBT Active असलेले)',
  'सर्व आवश्यक कागदपत्रांच्या स्कॅन केलेल्या प्रती (PDF किंवा JPG फॉरमॅट, 200KB ते 2MB)',
  'पासपोर्ट साईज रंगीत फोटो आणि पांढऱ्या कागदावरील स्वाक्षरीची स्कॅन कॉपी',
  'स्थिर इंटरनेट कनेक्शन आणि स्मार्टफोन किंवा लॅपटॉप/संगणक'
];

const DEFAULT_PRE_SUBMIT_CHECKS = [
  'नाव आधार कार्ड व बँक खात्याप्रमाणे अचूक भरले आहे का?',
  'स्वतःचा चालू व सक्रिय मोबाईल नंबर भरला आहे का?',
  'आधार नंबर / ओळखपत्र माहिती अचूक आहे का?',
  'बँक खाते क्रमांक आणि IFSC कोड 2 वेळा तपासून भरला आहे का?',
  'सर्व आवश्यक कागदपत्रे योग्य फॉरमॅटमध्ये स्पष्ट जोडली आहेत का?',
  'कोणतीही आवश्यक (Star/Mandatory *) जागा रिकामी नाही ना?'
];

const DEFAULT_PORTAL_WORKFLOW = [
  'अधिकृत सरकारी संकेतस्थळ उघडा',
  'नवीन नोंदणी (New Registration) किंवा OTP द्वारे लॉगिन करा',
  'संबंधित योजना / नवीन अर्ज पर्याय निवडा',
  'वैयक्तिक व बँक तपशील भरा',
  'आवश्यक कागदपत्रे अपलोड करा',
  'माहिती तपासून अर्ज सादर (Submit) करा',
  'पोचपावती (Acknowledgement Receipt) डाऊनलोड / स्क्रीनशॉट घ्या',
  'अर्जाची स्थिती (Application Status) ट्रॅक करा'
];

export const SchemeDetail: React.FC<SchemeDetailProps> = ({
  scheme,
  onBack,
  isBookmarked,
  onToggleBookmark
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [checkedDocs, setCheckedDocs] = useState<Record<number, boolean>>({});
  const [checkedPrep, setCheckedPrep] = useState<Record<number, boolean>>({});
  const [checkedPreSubmit, setCheckedPreSubmit] = useState<Record<number, boolean>>({});

  const toggleDocCheck = (idx: number) => {
    setCheckedDocs(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const togglePrepCheck = (idx: number) => {
    setCheckedPrep(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const togglePreSubmitCheck = (idx: number) => {
    setCheckedPreSubmit(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const generateShareMessage = () => {
    const isHousing = scheme.categoryId === 'housing';
    const isSenior = scheme.categoryId === 'seniors';
    const isDisability = scheme.categoryId === 'disabled';
    const isOther = scheme.categoryId === 'other';
    const headerPrefix = isHousing ? '🏠 ' : isSenior ? '👴 ' : isDisability ? '♿ ' : isOther ? '📑 ' : '🏛️ ';

    const mainBenefit = scheme.benefits && scheme.benefits.length > 0
      ? scheme.benefits[0]
      : 'शासकीय अर्थसहाय्य, पेन्शन व सवलतींचा थेट लाभ';

    const shortEligibility = scheme.eligibility && scheme.eligibility.length > 0
      ? scheme.eligibility[0]
      : 'अधिक माहितीसाठी अधिकृत सरकारी नियम व अटी पहा';

    const appUrl = typeof window !== 'undefined' ? window.location.origin : 'https://yojanasaathi.in';

    return `${headerPrefix}${scheme.name}\n\n${scheme.summary}\n\nमुख्य फायदा: ${mainBenefit}\n\nपात्रता: ${shortEligibility}\n\nअधिक माहितीसाठी Yojana Saathi App डाउनलोड करा.\n\n📱 Yojana Saathi — सर्व सरकारी योजना एका ठिकाणी\n\n🔗 ${appUrl}`;
  };

  const handleShareWhatsApp = async () => {
    const text = generateShareMessage();
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: scheme.name,
          text: text,
        });
        return;
      } catch {
        // User cancelled or share failed, proceed to WhatsApp fallback
      }
    }
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const handleCopyShareText = () => {
    try {
      const text = generateShareMessage();
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Gracefully handle any restriction
    }
  };

  const handleCopyShareLink = () => {
    try {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(window.location.href).catch(() => {});
      }
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Gracefully handle any security/permission restriction
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const isStateLevel = scheme.level.includes('महाराष्ट्र');
  const isOnlineAvailable = scheme.isOnlineApplicationAvailable !== false;
  const prepList = scheme.applicationPreparationChecklist && scheme.applicationPreparationChecklist.length > 0
    ? scheme.applicationPreparationChecklist
    : DEFAULT_PREPARATION_CHECKLIST;
  const preSubmitList = scheme.preSubmitChecklist && scheme.preSubmitChecklist.length > 0
    ? scheme.preSubmitChecklist
    : DEFAULT_PRE_SUBMIT_CHECKS;
  const workflowSteps = scheme.portalWorkflowSteps && scheme.portalWorkflowSteps.length > 0
    ? scheme.portalWorkflowSteps
    : DEFAULT_PORTAL_WORKFLOW;
  const lastVerifiedDate = scheme.lastVerified || 'मार्च २०२५';

  return (
    <div className="w-full pb-16 max-w-4xl mx-auto">
      {/* Top Back and Utility Bar */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <button
          onClick={onBack}
          id="back-to-list-btn"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFFFFF] border border-[#E2E7E1] text-[#17211B] hover:bg-[#F6F7F2] text-xs sm:text-sm font-semibold transition-colors shadow-xs cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#E87517]" />
          <span>मागे जा</span>
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={(e) => onToggleBookmark(scheme.id, e)}
            id="detail-bookmark-btn"
            className={`px-3 py-1.5 rounded-xl border transition-colors flex items-center gap-1.5 text-xs font-semibold cursor-pointer ${
              isBookmarked
                ? 'bg-[#E87517] text-white border-[#E87517] shadow-xs'
                : 'bg-[#FFFFFF] text-[#17211B] border-[#E2E7E1] hover:bg-[#F6F7F2]'
            }`}
            title={isBookmarked ? 'जतन केलेले हटवा' : 'योजना जतन करा'}
          >
            <Bookmark className="w-4 h-4 fill-current" />
            <span className="hidden sm:inline">{isBookmarked ? 'जतन केलेली' : 'जतन करा'}</span>
          </button>

          <button
            onClick={handleShareWhatsApp}
            id="detail-share-whatsapp-btn"
            className="px-3 py-1.5 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white border border-[#25D366] text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
            title="व्हॉट्सॲपवर शेअर करा"
          >
            <Share2 className="w-4 h-4" />
            <span className="hidden sm:inline">WhatsApp</span>
          </button>

          <button
            onClick={handlePrint}
            id="detail-print-btn"
            className="px-3 py-1.5 rounded-xl bg-[#FFFFFF] border border-[#E2E7E1] text-[#17211B] hover:bg-[#F6F7F2] text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
            title="प्रिंट काढा / PDF सेव्ह करा"
          >
            <Printer className="w-4 h-4 text-[#66736B]" />
            <span className="hidden sm:inline">प्रिंट</span>
          </button>
        </div>
      </div>

      {/* Main Header Card */}
      <div className="bg-[#FFFFFF] rounded-2xl border border-[#E2E7E1] p-5 sm:p-7 shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
        {/* Badges */}
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span
            className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${
              isStateLevel
                ? 'bg-[#E87517]/10 text-[#C25400] border-[#E87517]/25'
                : 'bg-[#FFF7ED] text-[#EA580C] border-[#EA580C]/25'
            }`}
          >
            {scheme.level}
          </span>

          {scheme.isPopular && (
            <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg bg-[#FFF7ED] text-[#C25400] border border-[#E87517]/30">
              <Sparkles className="w-3.5 h-3.5 text-[#E87517]" />
              महत्त्वाची व लोकप्रिय योजना
            </span>
          )}

          <span className="text-xs font-medium text-[#66736B] bg-[#F6F7F2] border border-[#E2E7E1] px-2.5 py-1 rounded-lg">
            अर्ज शुल्क: <strong className="text-[#17211B]">{scheme.applicationFee || 'विनामूल्य'}</strong>
          </span>

          <span className="text-xs font-medium text-[#66736B] bg-[#F6F7F2] border border-[#E2E7E1] px-2.5 py-1 rounded-lg flex items-center gap-1">
            <Clock className="w-3 h-3 text-[#E87517]" />
            शेवटची पडताळणी: <strong className="text-[#17211B]">{lastVerifiedDate}</strong>
          </span>
        </div>

        {/* Title & English Subtitle */}
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17211B] leading-tight">
          {scheme.name}
        </h1>
        {scheme.englishName && (
          <p className="text-sm sm:text-base text-[#66736B] font-medium mt-1">
            {scheme.englishName}
          </p>
        )}

        {/* Department Info */}
        <div className="mt-3 flex items-center gap-2 text-xs sm:text-sm text-[#66736B] bg-[#F6F7F2] border border-[#E2E7E1] p-3 rounded-xl">
          <Building className="w-4 h-4 text-[#E87517] shrink-0" />
          <span>संबधित विभाग: <strong className="text-[#17211B] font-semibold">{scheme.department}</strong></span>
        </div>

        {/* Quick Highlights / Tags */}
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {scheme.tags.map((tag, idx) => (
            <span
              key={idx}
              className="text-xs font-medium bg-[#E87517]/10 text-[#C25400] border border-[#E87517]/20 px-2.5 py-1 rounded-lg"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* A. योजना काय आहे? (Exact Order 1) */}
      {/* ========================================================================= */}
      <section className="mt-6 bg-[#FFFFFF] rounded-2xl border border-[#E2E7E1] p-5 sm:p-7 shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
        <div className="flex items-center gap-2.5 mb-3 pb-3 border-b border-[#E2E7E1]">
          <div className="p-2 rounded-xl bg-[#E87517]/10 text-[#E87517]">
            <Info className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#17211B]">
              ① योजना काय आहे?
            </h2>
            <p className="text-sm sm:text-base text-[#66736B]">
              योजनेचा मूळ उद्देश, स्वरूप आणि उपयुक्तता
            </p>
          </div>
        </div>

        <p className="text-base sm:text-lg text-[#17211B] leading-relaxed whitespace-pre-line">
          {scheme.about}
        </p>

        {/* Breakdown for clarity: कशासाठी आहे / कोणासाठी आहे */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
          <div className="bg-[#F6F7F2] p-4 rounded-xl border border-[#E2E7E1]">
            <span className="text-sm sm:text-base font-bold uppercase tracking-wider text-[#E87517] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              ही योजना कशासाठी आहे?
            </span>
            <p className="text-sm sm:text-base text-[#17211B] mt-1.5 leading-relaxed font-medium">
              {scheme.purpose || scheme.summary}
            </p>
          </div>

          <div className="bg-[#F6F7F2] p-4 rounded-xl border border-[#E2E7E1]">
            <span className="text-sm sm:text-base font-bold uppercase tracking-wider text-[#C25400] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              ही योजना कोणासाठी आहे?
            </span>
            <p className="text-sm sm:text-base text-[#17211B] mt-1.5 leading-relaxed font-medium">
              {scheme.targetAudience || (scheme.beneficiaryType ? `पात्र लाभार्थी: ${scheme.beneficiaryType}` : (scheme.categoryId === 'students' ? 'महाराष्ट्रातील शालेय व महाविद्यालयीन पात्र विद्यार्थी व विद्यार्थिनी.' : (scheme.categoryId === 'seniors' ? 'महाराष्ट्रातील ६० किंवा ६५ वर्षांवरील पात्र ज्येष्ठ नागरिक व वृद्ध व्यक्ती.' : 'महाराष्ट्रातील पात्र नागरिक व कुटुंबे.')))}
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* B. मुख्य फायदे (Exact Order 2) */}
      {/* ========================================================================= */}
      <section className="mt-6 bg-[#FFFFFF] rounded-2xl border border-[#E2E7E1] p-5 sm:p-7 shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
        <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-[#E2E7E1]">
          <div className="p-2 rounded-xl bg-[#E87517]/10 text-[#E87517]">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#17211B]">
              ② मुख्य फायदे
            </h2>
            <p className="text-sm sm:text-base text-[#66736B]">
              {scheme.categoryId === 'students' ? 'या योजनेतून विद्यार्थ्याला मिळणारे प्रत्यक्ष शैक्षणिक, आर्थिक व इतर फायदे' : (scheme.categoryId === 'seniors' ? 'या योजनेतून ज्येष्ठ नागरिकाला मिळणारे प्रत्यक्ष आर्थिक, आरोग्य, प्रवास व सामाजिक सुरक्षेचे फायदे' : 'या योजनेतून लाभार्थ्याला मिळणारे प्रत्यक्ष आर्थिक व इतर फायदे')}
            </p>
          </div>
        </div>

        <ul className="space-y-3">
          {scheme.benefits.map((benefit, idx) => (
            <li key={idx} className="flex items-start gap-3 text-base sm:text-lg text-[#17211B] bg-[#F6F7F2] p-3.5 rounded-xl border border-[#E2E7E1]">
              <Check className="w-5 h-5 text-[#E87517] shrink-0 mt-0.5 bg-[#E87517]/15 rounded-full p-0.5" />
              <span className="leading-relaxed font-medium">{benefit}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ========================================================================= */}
      {/* C. पात्रता (Exact Order 3) */}
      {/* ========================================================================= */}
      <section className="mt-6 bg-[#FFFFFF] rounded-2xl border border-[#E2E7E1] p-5 sm:p-7 shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
        <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-[#E2E7E1]">
          <div className="p-2 rounded-xl bg-[#E87517]/10 text-[#E87517]">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#17211B]">
              ③ पात्रता — या योजनेसाठी कोण अर्ज करू शकतो?
            </h2>
            <p className="text-sm sm:text-base text-[#66736B]">
              अर्ज करण्यापूर्वी खालील सर्व अधिकृत अटी व शर्ती काळजीपूर्वक तपासा
            </p>
          </div>
        </div>

        <ul className="space-y-3">
          {scheme.eligibility.map((item, idx) => (
            <li key={idx} className="flex items-start gap-3 text-base sm:text-lg text-[#17211B] bg-[#F6F7F2] p-3.5 rounded-xl border border-[#E2E7E1]">
              <div className="w-2.5 h-2.5 rounded-full bg-[#E87517] shrink-0 mt-2.5" />
              <span className="leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ========================================================================= */}
      {/* D. आवश्यक कागदपत्रे (Exact Order 4) */}
      {/* ========================================================================= */}
      <section className="mt-6 bg-[#FFFFFF] rounded-2xl border border-[#E2E7E1] p-5 sm:p-7 shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-[#E2E7E1]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#E87517]/10 text-[#E87517]">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#17211B]">
                ④ आवश्यक कागदपत्रे
              </h2>
              <p className="text-sm sm:text-base text-[#66736B]">
                अर्ज भरण्यास सुरुवात करण्यापूर्वी ही कागदपत्रे तयार ठेवा (तपासण्यासाठी टिक करा)
              </p>
            </div>
          </div>
          <span className="text-sm font-bold px-3 py-1.5 bg-[#FFF7ED] border border-[#E87517]/25 rounded-xl text-[#C25400] self-start sm:self-auto">
            {Object.values(checkedDocs).filter(Boolean).length} / {scheme.documents.length} तयार
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {scheme.documents.map((doc, idx) => {
            const isChecked = !!checkedDocs[idx];
            return (
              <label
                key={idx}
                onClick={() => toggleDocCheck(idx)}
                className={`p-3.5 rounded-xl border flex items-start gap-3 cursor-pointer transition-colors ${
                  isChecked
                    ? 'bg-[#E87517]/10 border-[#E87517]/30 text-[#17211B]'
                    : 'bg-[#F6F7F2] border-[#E2E7E1] hover:bg-[#FFFFFF] text-[#17211B]'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                    isChecked
                      ? 'bg-[#E87517] border-[#E87517] text-white'
                      : 'border-[#E2E7E1] bg-white'
                  }`}
                >
                  {isChecked && <Check className="w-3.5 h-3.5" />}
                </div>
                <span className={`text-base font-medium leading-relaxed ${isChecked ? 'line-through text-[#66736B]' : ''}`}>
                  {doc}
                </span>
              </label>
            );
          })}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* ⑤ अर्ज करण्यापूर्वीची तयारी (Application Preparation Checklist) */}
      {/* ========================================================================= */}
      <section className="mt-6 bg-[#FFFFFF] rounded-2xl border border-[#E2E7E1] p-5 sm:p-7 shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-[#E2E7E1]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#E87517]/10 text-[#E87517]">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#17211B]">
                ⑤ अर्ज करण्यापूर्वीची तयारी
              </h2>
              <p className="text-xs sm:text-sm text-[#66736B]">
                फॉर्म भरण्यास सुरुवात करण्यापूर्वी या सर्व बाबींची पूर्तता करा
              </p>
            </div>
          </div>
          <span className="text-xs sm:text-sm font-bold px-3 py-1.5 bg-[#FFF7ED] border border-[#E87517]/25 rounded-xl text-[#C25400] self-start sm:self-auto">
            {Object.values(checkedPrep).filter(Boolean).length} / {prepList.length} पूर्ण
          </span>
        </div>

        <div className="space-y-2.5">
          {prepList.map((item, idx) => {
            const isChecked = !!checkedPrep[idx];
            return (
              <label
                key={idx}
                onClick={() => togglePrepCheck(idx)}
                className={`p-3.5 rounded-xl border flex items-center gap-3 cursor-pointer transition-colors ${
                  isChecked
                    ? 'bg-[#E87517]/10 border-[#E87517]/30 text-[#17211B]'
                    : 'bg-[#F6F7F2] border-[#E2E7E1] hover:bg-[#FFFFFF] text-[#17211B]'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                    isChecked
                      ? 'bg-[#E87517] border-[#E87517] text-white'
                      : 'border-[#E2E7E1] bg-white'
                  }`}
                >
                  {isChecked && <Check className="w-3.5 h-3.5" />}
                </div>
                <span className={`text-base sm:text-lg font-medium leading-relaxed ${isChecked ? 'line-through text-[#66736B]' : ''}`}>
                  {item}
                </span>
              </label>
            );
          })}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* ⭐ घरबसल्या अर्ज कसा करायचा? (Main Purpose & Highlighted Guide) */}
      {/* ========================================================================= */}
      <section className="mt-6 bg-[#FFFFFF] rounded-2xl border-2 border-[#E87517] p-5 sm:p-7 shadow-[0_4px_16px_rgba(232,117,23,0.08)]">
        {/* Prominent Header Banner */}
        <div className="flex items-center gap-3 mb-4 pb-4 border-b border-[#E2E7E1]">
          <div className="w-12 h-12 rounded-2xl bg-[#E87517] text-white flex items-center justify-center font-bold shadow-xs shrink-0">
            <Smartphone className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-[#E87517] text-xs sm:text-sm font-bold uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              सर्वोच्च प्राधान्य मार्गदर्शिका (घरबसल्या अर्ज)
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#17211B]">
              ⭐ घरबसल्या अर्ज कसा करायचा?
            </h2>
            <p className="text-xs sm:text-sm text-[#66736B] font-medium">
              सायबर कॅफे किंवा एजंटकडे न जाता स्वतःच्या मोबाईलवरून अर्ज करण्याची संपूर्ण पडताळलेली पद्धत
            </p>
          </div>
        </div>

        {/* Primary Notice based on online availability */}
        {isOnlineAvailable ? (
          <div className="p-4 rounded-xl bg-[#E87517]/10 border border-[#E87517]/25 text-[#C25400] mb-6 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#E87517] shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-sm sm:text-base">
                मोबाईलवरून स्वतः अर्ज करा (Online Self-Application Available)
              </h4>
              <p className="text-sm sm:text-base text-[#17211B] mt-0.5 leading-relaxed">
                या योजनेसाठी अधिकृत ऑनलाइन अर्ज प्रक्रिया उपलब्ध आहे. अर्जदार / लाभार्थी खालील चरणबद्ध पायऱ्यांचा वापर करून थेट मोबाईलवरून विनामूल्य अर्ज सादर करू शकतात.
              </p>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] mb-6 flex items-start gap-3">
            <Info className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-sm sm:text-base text-[#92400E]">
                या योजनेसाठी सध्या घरबसल्या ऑनलाइन अर्ज करण्याची पद्धत उपलब्ध नाही. सरकारकडून ऑनलाइन अर्जाची अधिकृत लिंक अद्याप जाहीर झालेली नाही.
              </h4>
              <p className="text-sm sm:text-base text-[#17211B] mt-1 leading-relaxed">
                {scheme.offlineApplicationMethod || 'या योजनेचा अधिकृत अर्ज संबंधित शासकीय कार्यालय किंवा अंगणवाडी / सेतू / तालुका कार्यालयात प्रत्यक्ष विनामूल्य सादर करावा लागतो. खालील अधिकृत प्रक्रियेनुसार आवश्यक कागदपत्रे जोडून अर्ज करा.'}
              </p>
            </div>
          </div>
        )}

        {/* Step-by-Step Vertical Timeline */}
        <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-3 sm:before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-[#E2E7E1]">
          {scheme.howToApplySteps.map((step) => {
            const stepFormatted = String(step.stepNumber).padStart(2, '0');
            return (
              <div key={step.stepNumber} className="relative group">
                {/* Timeline node */}
                <div className="absolute -left-6 sm:-left-8 top-0.5 w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-[#E87517] text-white border-2 border-[#FFFFFF] flex items-center justify-center font-mono font-bold text-[11px] sm:text-xs shadow-xs group-hover:bg-[#D45B0B] transition-colors">
                  {stepFormatted}
                </div>

                {/* Step card content */}
                <div className="bg-[#F6F7F2] rounded-xl border border-[#E2E7E1] p-4 sm:p-5 transition hover:border-[#E87517]/50 hover:bg-[#FFFFFF]">
                  <h3 className="font-bold text-lg sm:text-xl text-[#17211B] leading-snug">
                    STEP {stepFormatted} — {step.title}
                  </h3>

                  <p className="mt-2 text-base sm:text-lg text-[#17211B] leading-relaxed font-normal">
                    {step.instruction}
                  </p>

                  {step.tip && (
                    <div className="mt-3 text-sm sm:text-base bg-[#FFF7ED] text-[#9A3412] border border-[#FDBA74] px-3.5 py-2.5 rounded-lg flex items-start gap-2.5">
                      <Info className="w-4.5 h-4.5 text-[#E87517] shrink-0 mt-0.5" />
                      <span className="leading-relaxed"><strong>महत्त्वाची टीप:</strong> {step.tip}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* =================================================================== */}
        {/* FORM भरताना मदत ("फॉर्ममध्ये काय भरायचे?") */}
        {/* =================================================================== */}
        <div className="mt-8 bg-[#F6F7F2] rounded-xl border border-[#E2E7E1] p-4 sm:p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-1.5 rounded-lg bg-[#E87517]/10 text-[#E87517]">
              <FileText className="w-4.5 h-4.5" />
            </div>
            <div>
              <h4 className="font-bold text-base sm:text-lg text-[#17211B]">
                फॉर्म भरताना कोणती माहिती भरायची? ("फॉर्ममध्ये काय भरायचे?")
              </h4>
              <p className="text-sm text-[#66736B]">
                या योजनेच्या अधिकृत फॉर्ममधील अचूक रकाने व तपशील
              </p>
            </div>
          </div>
          
          {scheme.formGuidance && scheme.formGuidance.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm sm:text-base">
              {scheme.formGuidance.map((guide, idx) => (
                <div key={idx} className="bg-[#FFFFFF] p-4 rounded-xl border border-[#E2E7E1]">
                  <strong className="text-[#C25400] block font-bold mb-1.5 text-base sm:text-lg">{guide.field}</strong>
                  <p className="text-[#17211B] text-sm sm:text-base leading-relaxed">{guide.instruction}</p>
                </div>
              ))}
            </div>
          ) : scheme.categoryId === 'students' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm sm:text-base">
              <div className="bg-[#FFFFFF] p-4 rounded-xl border border-[#E2E7E1]">
                <strong className="text-[#C25400] block font-bold mb-1.5 text-base sm:text-lg">विद्यार्थ्याचे पूर्ण नाव (Student Full Name)</strong>
                <p className="text-[#17211B] text-sm sm:text-base leading-relaxed">आधार कार्ड व 10वी/12वी गुणपत्रिकेवरील नोंदीनुसार अचूक स्पेलिंग भरा.</p>
              </div>
              <div className="bg-[#FFFFFF] p-4 rounded-xl border border-[#E2E7E1]">
                <strong className="text-[#C25400] block font-bold mb-1.5 text-base sm:text-lg">शाळा / कॉलेज व अभ्यासक्रम (College & Course)</strong>
                <p className="text-[#17211B] text-sm sm:text-base leading-relaxed">प्रवेश घेतलेले कॉलेज, AISHE कोड, सध्याचा वर्ग व अभ्यासक्रम निवडा.</p>
              </div>
              <div className="bg-[#FFFFFF] p-4 rounded-xl border border-[#E2E7E1]">
                <strong className="text-[#C25400] block font-bold mb-1.5 text-base sm:text-lg">कौटुंबिक वार्षिक उत्पन्न (Annual Family Income)</strong>
                <p className="text-[#17211B] text-sm sm:text-base leading-relaxed">तहसीलदारांच्या चालू वर्षाच्या उत्पन्न दाखल्यावरील अचूक रक्कम भरा.</p>
              </div>
              <div className="bg-[#FFFFFF] p-4 rounded-xl border border-[#E2E7E1]">
                <strong className="text-[#C25400] block font-bold mb-1.5 text-base sm:text-lg">बँक खाते व आधार सीडिंग (Aadhaar Seeded Bank Account)</strong>
                <p className="text-[#17211B] text-sm sm:text-base leading-relaxed">शिष्यवृत्ती थेट जमा होण्यासाठी स्वतःचे आधार सीडेड बँक खाते व IFSC कोड भरा.</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm sm:text-base">
              <div className="bg-[#FFFFFF] p-4 rounded-xl border border-[#E2E7E1]">
                <strong className="text-[#C25400] block font-bold mb-1.5 text-base sm:text-lg">अर्जदाराचे नाव (Applicant Name)</strong>
                <p className="text-[#17211B] text-sm sm:text-base leading-relaxed">आधार कार्डवरील नोंदीनुसार अचूक स्पेलिंग भरा.</p>
              </div>
              <div className="bg-[#FFFFFF] p-4 rounded-xl border border-[#E2E7E1]">
                <strong className="text-[#C25400] block font-bold mb-1.5 text-base sm:text-lg">मोबाईल नंबर (Mobile OTP)</strong>
                <p className="text-[#17211B] text-sm sm:text-base leading-relaxed">आधार कार्डशी लिंक असलेला चालू मोबाईल नंबर ज्यावर पडताळणी OTP येईल.</p>
              </div>
              <div className="bg-[#FFFFFF] p-4 rounded-xl border border-[#E2E7E1]">
                <strong className="text-[#C25400] block font-bold mb-1.5 text-base sm:text-lg">पत्ता व संवर्ग तपशील (Address & Category)</strong>
                <p className="text-[#17211B] text-sm sm:text-base leading-relaxed">गाव, तालुका, जिल्हा, प्रवर्ग आणि अधिवास माहिती अचूक निवडा.</p>
              </div>
              <div className="bg-[#FFFFFF] p-4 rounded-xl border border-[#E2E7E1]">
                <strong className="text-[#C25400] block font-bold mb-1.5 text-base sm:text-lg">बँक खाते (Aadhaar Seeded Bank Account)</strong>
                <p className="text-[#17211B] text-sm sm:text-base leading-relaxed">थेट लाभ हस्तांतरणासाठी (DBT) आधार जोडणी असलेल्या खात्याचा क्रमांक व IFSC कोड.</p>
              </div>
            </div>
          )}
        </div>

        {/* =================================================================== */}
        {/* DOCUMENT UPLOAD माहिती ("Documents कुठे/कसे upload करायचे?") */}
        {/* =================================================================== */}
        <div className="mt-4 bg-[#F6F7F2] rounded-xl border border-[#E2E7E1] p-4 sm:p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-1.5 rounded-lg bg-[#E87517]/10 text-[#E87517]">
              <Camera className="w-4.5 h-4.5" />
            </div>
            <div>
              <h4 className="font-bold text-base sm:text-lg text-[#17211B]">
                कागदपत्रे कशी अपलोड करायची? (Document Upload Guide)
              </h4>
              <p className="text-sm text-[#66736B]">
                अधिकृत पोर्टलवर कागदपत्रे जोडताना घ्यायची दक्षता
              </p>
            </div>
          </div>

          {scheme.documentUploadGuidance && scheme.documentUploadGuidance.length > 0 ? (
            <div className="space-y-2.5 mb-3">
              {scheme.documentUploadGuidance.map((doc, idx) => (
                <div key={idx} className="bg-[#FFFFFF] p-4 rounded-xl border border-[#E2E7E1] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-sm sm:text-base">
                  <div className="font-semibold text-[#17211B] flex items-center gap-2.5">
                    <span className="text-[#E87517] font-bold text-base sm:text-lg">✓</span>
                    <span className="text-base font-bold text-[#17211B]">{doc.docName}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {doc.formatAndSize && (
                      <span className="text-[#C25400] font-mono text-xs sm:text-sm bg-[#E87517]/10 border border-[#E87517]/20 px-2.5 py-1 rounded-md font-semibold">
                        {doc.formatAndSize}
                      </span>
                    )}
                    {doc.tip && (
                      <span className="text-[#66736B] text-xs sm:text-sm">({doc.tip})</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <ul className="space-y-2.5 text-sm sm:text-base text-[#17211B]">
              <li className="flex items-start gap-2.5">
                <span className="text-[#E87517] font-bold text-base mt-0.5">✓</span>
                <span className="leading-relaxed"><strong>फॉरमॅट:</strong> सर्वसाधारणपणे PDF किंवा JPG/JPEG फॉरमॅट अधिकृत पोर्टलवर स्वीकारला जातो.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-[#E87517] font-bold text-base mt-0.5">✓</span>
                <span className="leading-relaxed"><strong>फाईल साईज:</strong> कागदपत्रांची साईज सामान्यतः 100 KB ते 500 KB दरम्यान असावी (सर्व अक्षरे व शिक्के स्पष्ट दिसावेत).</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-[#E87517] font-bold text-base mt-0.5">✓</span>
                <span className="leading-relaxed"><strong>पडताळणी:</strong> अपलोड केल्यानंतर "View / Preview" बटनावर क्लिक करून जोडलेली फाईल बरोबर आहे का ते खात्री करा.</span>
              </li>
            </ul>
          )}
        </div>

        {/* =================================================================== */}
        {/* STEP 6: FORM तपासा (Pre-Submission Checklist) */}
        {/* =================================================================== */}
        <div className="mt-4 bg-[#FFFFFF] rounded-xl border-2 border-[#E87517]/40 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-1.5 rounded-lg bg-[#E87517]/10 text-[#E87517]">
              <SearchCheck className="w-4.5 h-4.5" />
            </div>
            <div>
              <h4 className="font-bold text-base sm:text-lg text-[#17211B]">
                फॉर्म सबमिट करण्यापूर्वी तपासा (Pre-Submission Checklist)
              </h4>
              <p className="text-sm text-[#66736B]">
                अर्ज सादर करण्यापूर्वी खालील सर्व बाबी बरोबर असल्याची पडताळणी करून टिक करा:
              </p>
            </div>
          </div>
          <div className="space-y-2">
            {preSubmitList.map((checkItem, idx) => {
              const isChecked = !!checkedPreSubmit[idx];
              return (
                <label
                  key={idx}
                  onClick={() => togglePreSubmitCheck(idx)}
                  className={`p-3.5 rounded-lg border flex items-center gap-3 cursor-pointer text-sm sm:text-base transition-colors ${
                    isChecked
                      ? 'bg-[#E87517]/10 border-[#E87517]/30 text-[#17211B] font-medium'
                      : 'bg-[#F6F7F2] border-[#E2E7E1] text-[#17211B]'
                  }`}
                >
                  <div
                    className={`w-4.5 h-4.5 rounded border flex items-center justify-center shrink-0 ${
                      isChecked ? 'bg-[#E87517] border-[#E87517] text-white' : 'border-[#E2E7E1] bg-white'
                    }`}
                  >
                    {isChecked && <Check className="w-3.5 h-3.5" />}
                  </div>
                  <span className="leading-relaxed text-base sm:text-lg">{checkItem}</span>
                </label>
              );
            })}
          </div>
        </div>

        {/* =================================================================== */}
        {/* SUBMIT केल्यानंतर (Application Number, Receipt, Status Check, Next Steps) */}
        {/* =================================================================== */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
          <div className="bg-[#F6F7F2] p-4 rounded-xl border border-[#E2E7E1]">
            <div className="flex items-center gap-1.5 text-[#C25400] font-bold text-base sm:text-lg mb-1.5">
              <Send className="w-4.5 h-4.5" />
              १. अर्ज सबमिशन (Submit)
            </div>
            <p className="text-base sm:text-lg text-[#17211B] leading-relaxed">
              अंतिम "Submit" बटनावर क्लिक करा. नोंदणीकृत मोबाईलवर SMS द्वारे तात्काळ पुष्टी संदेश प्राप्त होईल.
            </p>
          </div>

          <div className="bg-[#F6F7F2] p-4 rounded-xl border border-[#E2E7E1]">
            <div className="flex items-center gap-1.5 text-[#C25400] font-bold text-base sm:text-lg mb-1.5">
              <Download className="w-4.5 h-4.5" />
              २. पावती (Receipt / Number)
            </div>
            <p className="text-base sm:text-lg text-[#17211B] leading-relaxed">
              स्क्रीनवर येणाऱ्या <strong>Application ID / अर्ज पोचपावतीचा स्क्रीनशॉट घ्या</strong> किंवा PDF डाउनलोड करून सेव्ह ठेवा.
            </p>
          </div>

          <div className="bg-[#F6F7F2] p-4 rounded-xl border border-[#E2E7E1]">
            <div className="flex items-center gap-1.5 text-[#C25400] font-bold text-base sm:text-lg mb-1.5">
              <Clock className="w-4.5 h-4.5" />
              ३. स्थिती (Status Tracking)
            </div>
            <p className="text-base sm:text-lg text-[#17211B] leading-relaxed">
              {scheme.statusTrackingGuidance || 'पोर्टलवरील "माझे अर्ज" किंवा "Track Application" पर्यायात अर्ज क्रमांक टाकून घरबसल्या मंजुरी तपासा.'}
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. EXPLAIN WHAT HAPPENS AFTER CLICKING THE LINK (ही लिंक उघडल्यानंतर काय करायचे?) */}
      {/* ========================================================================= */}
      <section className="mt-6 bg-[#FFFFFF] rounded-2xl border border-[#E2E7E1] p-5 sm:p-6 shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
        <div className="flex items-center gap-2 mb-3">
          <div className="p-2 rounded-xl bg-[#E87517]/10 text-[#E87517]">
            <ArrowDown className="w-4.5 h-4.5" />
          </div>
          <div>
            <h3 className="font-bold text-base sm:text-lg text-[#17211B]">
              ही लिंक उघडल्यानंतर पुढे काय करायचे? (What Happens Next)
            </h3>
            <p className="text-sm text-[#66736B]">
              खालील अधिकृत लिंकवर क्लिक केल्यावर स्क्रीनवर दिसणारा क्रमिक मार्ग
            </p>
          </div>
        </div>

        <div className="space-y-2 mt-4">
          {workflowSteps.map((stepText, idx) => (
            <div key={idx} className="flex items-center gap-3 text-sm sm:text-base text-[#17211B] bg-[#F6F7F2] p-3.5 rounded-xl border border-[#E2E7E1]">
              <span className="w-6 h-6 rounded-full bg-[#E87517] text-white flex items-center justify-center font-bold text-xs sm:text-sm shrink-0">
                {idx + 1}
              </span>
              <span className="font-medium leading-relaxed">{stepText}</span>
              {idx < workflowSteps.length - 1 && (
                <span className="ml-auto text-[#66736B] hidden sm:inline">↓</span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. VERY IMPORTANT: LINK EXPLANATION (अधिकृत अर्जाची लिंक) */}
      {/* ========================================================================= */}
      <section className="mt-6 bg-[#F6F7F2] rounded-2xl border-2 border-[#E87517] p-5 sm:p-7 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-[#C25400] text-xs font-bold uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4 text-[#E87517]" />
              अधिकृत सरकारी संकेतस्थळ (Official Portal)
            </div>
            <h4 className="font-bold text-base sm:text-xl text-[#17211B] mt-1">
              अधिकृत अर्जाची लिंक
            </h4>
            <p className="text-xs sm:text-sm text-[#17211B] font-semibold mt-0.5">
              {scheme.officialPortalName}
            </p>
            <p className="text-xs text-[#66736B] font-mono mt-0.5 break-all">
              {scheme.officialUrl}
            </p>
          </div>

          <a
            href={typeof scheme.officialUrl === 'string' && /^https:\/\//i.test(scheme.officialUrl) ? scheme.officialUrl : '#'}
            target="_blank"
            rel="noopener noreferrer"
            id="official-apply-online-link"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#E87517] hover:bg-[#D45B0B] text-white font-bold text-sm sm:text-base shadow-sm transition duration-150 shrink-0 text-center cursor-pointer"
          >
            <span>{isOnlineAvailable ? 'अधिकृत वेबसाईटवर अर्ज करा' : 'अधिकृत वेबसाईट पहा / माहिती पोर्टल'}</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        {/* If applications are currently closed: mandated verified notice */}
        {scheme.isApplicationClosed && (
          <div className="mt-4 p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] flex items-start gap-2.5 text-sm sm:text-base leading-relaxed font-medium">
            <AlertTriangle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
            <p>
              या योजनेसाठी सध्या ऑनलाइन अर्ज प्रक्रिया उपलब्ध नाही.
            </p>
          </div>
        )}

        {/* If offline application: mandated warning right under the official link */}
        {!isOnlineAvailable && (
          <div className="mt-4 p-4 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] flex items-start gap-2.5 text-sm sm:text-base leading-relaxed font-medium">
            <Info className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
            <p>
              {scheme.categoryId === 'other'
                ? 'या योजनेसाठी सध्या घरबसल्या ऑनलाइन अर्जाची पद्धत उपलब्ध नाही. सरकारकडून ऑनलाइन अर्जाची अधिकृत लिंक अद्याप जाहीर केलेली नाही.'
                : 'या योजनेसाठी सध्या घरबसल्या ऑनलाइन अर्जाची अधिकृत लिंक उपलब्ध नाही.'}
            </p>
          </div>
        )}

        {/* MANDATED OFFICIAL DISCLAIMERS */}
        <div className="mt-4 pt-4 border-t border-[#E2E7E1] space-y-2.5">
          <div className="flex items-start gap-2.5 text-sm sm:text-base text-[#C25400] bg-[#E87517]/10 p-3.5 rounded-xl border border-[#E87517]/20 font-semibold leading-relaxed">
            <ShieldCheck className="w-5 h-5 text-[#E87517] shrink-0 mt-0.5" />
            <p>
              ही लिंक संबंधित अधिकृत सरकारी वेबसाईटची आहे. अर्ज करण्यापूर्वी अधिकृत वेबसाइटवरील नवीनतम पात्रता, कागदपत्रे आणि नियम तपासा.
            </p>
          </div>

          <div className="flex items-start gap-2.5 text-sm text-[#17211B] bg-[#FFFBEB] p-3.5 rounded-xl border border-[#FDE68A] leading-relaxed">
            <AlertCircle className="w-5 h-5 text-[#E87517] shrink-0 mt-0.5" />
            <p>
              <strong>महत्त्वाची सूचना:</strong> Yojana Saathi हे सरकारी माहिती समजून घेण्यासाठी आणि अधिकृत अर्ज प्रक्रियेबद्दल मार्गदर्शन करण्यासाठी तयार केलेले माहिती व्यासपीठ आहे. ही सरकारी वेबसाईट किंवा सरकारी विभाग नाही. योजनेचे नियम, पात्रता, कागदपत्रे आणि अर्ज प्रक्रिया बदलू शकते. अर्ज करण्यापूर्वी संबंधित अधिकृत सरकारी वेबसाइटवरील नवीनतम माहिती तपासा.
            </p>
          </div>
        </div>
      </section>

      {/* Common Mistakes to Avoid (सामान्य चुका टाळा) */}
      {scheme.commonMistakesToAvoid && scheme.commonMistakesToAvoid.length > 0 && (
        <section className="mt-6 bg-[#FFFFFF] rounded-2xl border border-[#E87517]/30 p-5 sm:p-6 shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-2 rounded-xl bg-[#E87517]/10 text-[#E87517]">
              <AlertCircle className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg text-[#17211B]">
                अर्ज करताना या सामान्य चुका टाळा (Mistakes to Avoid)
              </h3>
              <p className="text-sm text-[#66736B]">
                अर्ज नामंजूर होऊ नये म्हणून या महत्त्वाच्या बाबींची विशेष काळजी घ्या
              </p>
            </div>
          </div>
          <ul className="space-y-2.5 mt-3">
            {scheme.commonMistakesToAvoid.map((mistake, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm sm:text-base text-[#17211B] bg-[#F6F7F2] p-3.5 rounded-xl border border-[#E2E7E1]">
                <span className="text-[#E87517] font-bold shrink-0 mt-0.5">⚠️</span>
                <span className="leading-relaxed">{mistake}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 7. OFFICIAL HELPLINE (अधिकृत हेल्पलाइन / संपर्क) */}
      {/* ========================================================================= */}
      <section className="mt-6 bg-[#1c1917] text-white rounded-2xl p-5 sm:p-6 shadow-sm border border-[#E87517]/30">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-3 rounded-xl bg-white/10 text-[#FDBA74] shrink-0 border border-white/10">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-base sm:text-lg">
                अधिकृत हेल्पलाइन / संपर्क
              </h4>
              <p className="text-xs sm:text-sm text-white/90 mt-0.5">
                योजनेचा अधिकृत संपर्क / हेल्पलाइन: <strong className="text-white text-sm sm:text-base font-bold">{scheme.helpline}</strong>
              </p>
              <p className="text-xs text-white/80 mt-0.5">
                महाराष्ट्र शासन नागरिक मदत केंद्र: <strong className="text-white">1800-120-8040</strong> (टोल-फ्री)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShareWhatsApp}
              className="px-4 py-2.5 rounded-xl bg-[#E87517] hover:bg-[#D45B0B] text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              <span>मित्रांना पाठवा</span>
            </button>
            <button
              onClick={handleCopyShareLink}
              className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm flex items-center gap-1.5 transition-colors border border-white/20 cursor-pointer"
            >
              <Copy className="w-4 h-4" />
              <span>{copiedLink ? 'कॉपी झाली!' : 'लिंक कॉपी'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 8. SHARE SCHEME WITH FRIENDS (मित्रांना योजना पाठवा) */}
      {/* ========================================================================= */}
      <section className="mt-6 bg-[#FFFFFF] rounded-2xl border-2 border-[#E87517]/30 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#E87517]/10 text-[#E87517] flex items-center justify-center shrink-0 border border-[#E87517]/20">
              <Share2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg sm:text-xl text-[#17211B] flex items-center gap-2">
                <span>📤 मित्रांना योजना पाठवा</span>
              </h3>
              <p className="text-sm sm:text-base text-[#66736B] mt-1 leading-relaxed">
                {scheme.categoryId === 'housing'
                  ? 'ही उपयुक्त घरकुल योजना गरजू कुटुंब, बेघर बांधव, मित्र किंवा नातेवाईकांना शेअर करून त्यांना हक्काचे पक्के घर मिळवून देण्यास मदत करा.'
                  : scheme.categoryId === 'seniors'
                  ? 'ही उपयुक्त योजना गरजू ज्येष्ठ नागरिक, वृद्ध आई-वडील, मित्र किंवा नातेवाईकांना शेअर करून त्यांना शासकीय योजनांचा लाभ मिळवून द्या.'
                  : scheme.categoryId === 'disabled'
                  ? 'ही उपयुक्त योजना गरजू दिव्यांग बांधव, मित्र, नातेवाईक किंवा व्हॉट्सॲप ग्रुपवर शेअर करून त्यांना शासकीय योजनांचा लाभ मिळवून द्या.'
                  : scheme.categoryId === 'other'
                  ? 'ही उपयुक्त शासकीय योजना सर्वसामान्य नागरिक, कुटुंब, मित्र किंवा नातेवाईकांना शेअर करून त्यांना शासकीय सेवा व योजनांचा लाभ मिळवून द्या.'
                  : 'ही उपयुक्त योजना गरजू नागरिक, मित्र, नातेवाईक किंवा व्हॉट्सॲप ग्रुपवर शेअर करून त्यांना शासकीय योजनांचा लाभ मिळवून द्या.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
            <button
              onClick={handleShareWhatsApp}
              className="w-full sm:w-auto px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] active:scale-[0.98] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
            >
              <Share2 className="w-5 h-5" />
              <span>WhatsApp वर पाठवा</span>
            </button>
            <button
              onClick={handleCopyShareText}
              className="w-full sm:w-auto px-4 py-3 rounded-xl bg-[#F6F7F2] hover:bg-[#E2E7E1] active:scale-[0.98] text-[#17211B] font-semibold text-sm sm:text-base flex items-center justify-center gap-1.5 transition-all border border-[#E2E7E1] cursor-pointer"
            >
              <Copy className="w-4 h-4 text-[#66736B]" />
              <span>{copiedLink ? 'माहिती कॉपी झाली!' : 'माहिती कॉपी करा'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 9. LAST VERIFIED INFORMATION (शेवटची पडताळणी) */}
      {/* ========================================================================= */}
      <div className="mt-4 text-center text-xs sm:text-sm text-[#66736B]">
        <span>Last Verified: <strong>{lastVerifiedDate}</strong></span>
        <span className="mx-2">•</span>
        <span>अधिकृत सरकारी मार्गदर्शक तत्त्वानुसार पडताळलेली माहिती</span>
      </div>

      {/* ========================================================================= */}
      {/* 9. MANDATORY CONTACT / FEEDBACK MESSAGE */}
      {/* ========================================================================= */}
      <div className="mt-5 p-4 rounded-xl bg-[#FFFFFF] border border-[#E2E7E1] text-center shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
        <p className="text-sm sm:text-base text-[#17211B] font-medium leading-relaxed">
          📩 App मध्ये काही अडचण येत असल्यास किंवा काही समस्या/चूक आढळल्यास कृपया आम्हाला कळवा: @adityashinde5899gmail.com
        </p>
      </div>
    </div>
  );
};
