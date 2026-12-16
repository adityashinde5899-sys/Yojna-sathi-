import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';
const ADMOB_AD_UNITS: any = {};
const admobService: any = {
  showAppOpen: async () => {},
  loadAppOpen: async () => {},
};

interface AdMobAppOpenProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdMobAppOpen: React.FC<AdMobAppOpenProps> = ({ isOpen, onClose }) => {
  const [secondsRemaining, setSecondsRemaining] = useState(4);

  useEffect(() => {
    if (!isOpen) {
      setSecondsRemaining(4);
      return;
    }

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && secondsRemaining === 0) {
      onClose();
    }
  }, [isOpen, secondsRemaining, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Google AdMob App Open Ad"
      id="admob-app-open-overlay"
      className="fixed inset-0 z-50 bg-[#000000]/85 backdrop-blur-xs flex flex-col justify-between p-4 sm:p-6 animate-in fade-in duration-150"
    >
      <div className="flex items-center justify-between w-full max-w-xl mx-auto pt-2">
        <div className="flex items-center gap-2">
          <span className="bg-[#212529] text-white text-[10px] font-bold px-2 py-0.5 rounded tracking-wide uppercase border border-white/20">
            Ad • AdMob App Open
          </span>
          <span className="text-[10px] text-white/70 font-mono hidden sm:inline">
            Unit: {ADMOB_AD_UNITS.App_Resume_Open_Ad.slice(-10)}
          </span>
        </div>

        <button
          onClick={onClose}
          id="admob-app-open-dismiss-btn"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-white/20 hover:bg-white/30 backdrop-blur-md px-3.5 py-1.5 rounded-full transition-colors cursor-pointer border border-white/20"
        >
          <span>ॲपवर जा ({secondsRemaining}s)</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="w-full max-w-md mx-auto my-auto bg-white rounded-3xl p-6 sm:p-8 text-center shadow-2xl border border-white/20">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#E87517] to-[#F97316] text-white flex items-center justify-center text-3xl font-black mx-auto mb-4 shadow-md">
          <Sparkles className="w-8 h-8 text-[#FFD700]" />
        </div>

        <span className="text-xs font-bold text-[#E87517] uppercase tracking-wider">
          Google AdMob • App Open Ad
        </span>

        <h3 className="text-xl sm:text-2xl font-black text-[#17211B] mt-2">
          योजना साथी (Yojana Saathi)
        </h3>

        <p className="text-xs sm:text-sm text-[#495057] mt-2 leading-relaxed">
          तुम्ही ॲपमध्ये परत आल्यावर ही माहितीपूर्ण जाहिरात मर्यादित अंतराने दर्शवली जाते.
        </p>

        <div className="mt-4 p-2.5 rounded-xl bg-[#F8F9FA] border border-[#E9ECEF] text-[11px] font-mono text-[#6C757D]">
          Unit ID: {ADMOB_AD_UNITS.App_Resume_Open_Ad}
        </div>

        <button
          onClick={onClose}
          className="mt-6 w-full py-3 px-4 rounded-xl bg-[#E87517] hover:bg-[#D45B0B] text-white font-bold text-sm shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <span>माहिती पाहणे सुरू ठेवा</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="text-center text-[11px] text-white/60 pb-2">
        <span className="flex items-center justify-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5" />
          अधिकृत शासकीय योजना माहिती अखंडपणे उपलब्ध
        </span>
      </div>
    </div>
  );
};
