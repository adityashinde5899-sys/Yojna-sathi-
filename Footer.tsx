import React from 'react';
import { ShieldCheck, PhoneCall, Heart, ExternalLink } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#1c1917] text-[#E2E7E1] pt-12 pb-[calc(6rem+var(--admob-banner-offset,0px))] sm:pb-[calc(3.5rem+var(--admob-banner-offset,0px))] border-t border-[#E87517]/30 text-xs sm:text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Col 1: About */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-lg bg-[#E87517] text-white border border-white/40 flex items-center justify-center font-extrabold text-lg shadow-sm">
                य
              </div>
              <span className="text-xl font-extrabold text-white tracking-tight">
                योजना साथी (Yojana Saathi)
              </span>
            </div>
            <p className="text-white/80 text-xs sm:text-sm leading-relaxed max-w-lg">
              महाराष्ट्र व केंद्र शासनाच्या सर्व लोककल्याणकारी योजनांची खरी व अधिकृत माहिती एकाच ठिकाणी मिळवून देणारे स्वतंत्र मार्गदर्शक पोर्टल. नागरिकांना घरबसल्या योजनांचे नियम समजून घेऊन थेट अधिकृत सरकारी वेबसाईटवरून अर्ज करता यावा हा आमचा मुख्य उद्देश आहे.
            </p>
            <div className="mt-4 flex items-center gap-2 text-[#E87517] text-xs font-semibold">
              <ShieldCheck className="w-4 h-4 text-[#E87517]" />
              <span>१००% अधिकृत शासकीय संकेतस्थळांवर आधारित माहिती संकलन</span>
            </div>
          </div>

          {/* Col 2: Useful Government Portals */}
          <div>
            <h4 className="text-white font-bold text-sm mb-3">
              अधिकृत सरकारी संकेतस्थळे
            </h4>
            <ul className="space-y-2 text-white/75 text-xs">
              <li>
                <a
                  href="https://aaplesarkar.mahaonline.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#E87517] flex items-center gap-1.5 transition-colors"
                >
                  <span>आपले सरकार (MahaOnline)</span>
                  <ExternalLink className="w-3 h-3 text-[#E87517]" />
                </a>
              </li>
              <li>
                <a
                  href="https://mahadbt.maharashtra.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#E87517] flex items-center gap-1.5 transition-colors"
                >
                  <span>महाडीबीटी शिष्यवृत्ती पोर्टल</span>
                  <ExternalLink className="w-3 h-3 text-[#E87517]" />
                </a>
              </li>
              <li>
                <a
                  href="https://pmkisan.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#E87517] flex items-center gap-1.5 transition-colors"
                >
                  <span>पीएम किसान सन्मान निधी</span>
                  <ExternalLink className="w-3 h-3 text-[#E87517]" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.jansamarth.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#E87517] flex items-center gap-1.5 transition-colors"
                >
                  <span>जनसमर्थ राष्ट्रीय कर्ज पोर्टल</span>
                  <ExternalLink className="w-3 h-3 text-[#E87517]" />
                </a>
              </li>
              <li>
                <a
                  href="https://housing.mhada.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#E87517] flex items-center gap-1.5 transition-colors"
                >
                  <span>म्हाडा गृहनिर्माण सोडत</span>
                  <ExternalLink className="w-3 h-3 text-[#E87517]" />
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Emergency Helplines */}
          <div>
            <h4 className="text-white font-bold text-sm mb-3 flex items-center gap-1.5">
              <PhoneCall className="w-4 h-4 text-[#E87517]" />
              <span>महत्त्वाचे हेल्पलाइन क्रमांक</span>
            </h4>
            <ul className="space-y-1.5 text-white/75 text-xs">
              <li>
                <span className="text-white font-bold">1800-120-8040</span> - आपले सरकार (टोल-फ्री)
              </li>
              <li>
                <span className="text-white font-bold">181</span> - महिला सहाय्यता हेल्पलाइन
              </li>
              <li>
                <span className="text-white font-bold">14567</span> - एल्डर लाईन (ज्येष्ठ नागरिक)
              </li>
              <li>
                <span className="text-white font-bold">104</span> - आरोग्य सल्ला व रुग्णवाहिका
              </li>
              <li>
                <span className="text-white font-bold">1098</span> - चाइल्ड लाईन (बाल संरक्षण)
              </li>
              <li>
                <span className="text-white font-bold">112</span> - आपत्कालीन राष्ट्रीय प्रतिसाद
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Disclaimer & Copyright */}
        <div className="pt-6 border-t border-white/10 flex flex-col gap-3 text-xs text-white/70">
          <div className="bg-black/25 p-4 rounded-xl border border-white/10 text-justify sm:text-left leading-relaxed text-[11px] sm:text-xs">
            <strong className="text-white block mb-1">महत्त्वाची सूचना व अस्वीकरण (Disclaimer):</strong>
            Yojana Saathi हे सरकारी माहिती समजून घेण्यासाठी आणि अधिकृत अर्ज प्रक्रियेबद्दल मार्गदर्शन करण्यासाठी तयार केलेले माहिती व्यासपीठ आहे. ही सरकारी वेबसाईट किंवा सरकारी विभाग नाही. योजनेचे नियम, पात्रता, कागदपत्रे आणि अर्ज प्रक्रिया बदलू शकते. अर्ज करण्यापूर्वी संबंधित अधिकृत सरकारी वेबसाइटवरील नवीनतम माहिती तपासा.
          </div>
          
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-2 text-[11px] text-white/60">
            <p>© {new Date().getFullYear()} योजना साथी (Yojana Saathi) — सर्व हक्क राखीव.</p>
            <div className="shrink-0 flex items-center gap-1 text-white/75">
              <span>महाराष्ट्रातील जनतेसाठी सस्नेह निर्मित</span>
              <Heart className="w-3.5 h-3.5 text-[#E87517] fill-current" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
