import React, { useState, useEffect } from 'react';
import { X, Info, ExternalLink, Sparkles } from 'lucide-react';
const ADMOB_AD_UNITS: any = {};
const admobService: any = {
  showInterstitial: async () => {},
  prepareInterstitial: async () => {},
  loadInterstitial: async () => {},
};

interface AdMobInterstitialProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdMobInterstitial: React.FC<AdMobInterstitialProps> = ({ isOpen, onClose }) => {
  const [secondsRemaining, setSecondsRemaining] = useState(5);
  const [canClose, setCanClose] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setSecondsRemaining(5);
      setCanClose(false);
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
      setCanClose(true);
    }
  }, [isOpen, secondsRemaining]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Google AdMob Interstitial Ad"
      id="admob-interstitial-overlay"
      className="fixed inset-0 z-50 bg-[#000000]/80 backdrop-blur-xs flex flex-col items-center justify-center p-4 animate-in fade-in duration-200"
    >
      <div className="w-full max-w-lg bg-[#FFFFFF] rounded-2xl overflow-hidden shadow-2xl border border-[#CED4DA] flex flex-col">
        <div className="bg-[#F8F9FA] px-4 py-2.5 border-b border-[#E9ECEF] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="bg-[#343A40] text-white text-[10px] font-bold px-2 py-0.5 rounded tracking-wide uppercase">
              Ad • AdMob
            </span>
            <span className="text-[10px] text-[#6C757D] font-mono hidden sm:inline">
              Unit: {ADMOB_AD_UNITS.Transition_Interstitial.slice(-10)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!canClose ? (
              <span className="text-xs font-semibold text-[#495057] bg-[#E9ECEF] px-2.5 py-1 rounded-full">
                जाहिरात बंद होईल: {secondsRemaining}s
              </span>
            ) : (
              <button
                onClick={onClose}
                id="admob-interstitial-close-btn"
                className="inline-flex items-center gap-1 text-xs font-bold text-white bg-[#212529] hover:bg-[#000000] px-3 py-1 rounded-full transition-colors cursor-pointer"
              >
                <span>बंद करा</span>
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="p-6 sm:p-8 flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#E87517] to-[#F97316] text-white flex items-center justify-center text-2xl font-black shadow-md mb-4">
            <Sparkles className="w-8 h-8 text-[#FFD700]" />
          </div>

          <span className="text-xs text-[#E87517] font-bold uppercase tracking-wider mb-1">
            Google AdMob Interstitial
          </span>

          <h3 className="text-xl sm:text-2xl font-bold text-[#17211B] max-w-sm">
            सुरक्षित डिजिटल सेवा आणि कौशल्य विकास
          </h3>

          <p className="text-sm text-[#495057] mt-2.5 max-w-md leading-relaxed">
            युझर अनुभव अबाधित ठेवण्यासाठी ही जाहिरात ठराविक अंतराने व नैसर्गिक नेव्हिगेशन दरम्यान दाखवली जाते.
          </p>

          <div className="mt-4 p-3 rounded-xl bg-[#F8F9FA] border border-[#E9ECEF] text-xs font-mono text-[#6C757D] w-full text-center">
            AdMob Interstitial ID: {ADMOB_AD_UNITS.Transition_Interstitial}
          </div>

          <div className="mt-6 flex flex-col sm:flex-row items-center gap-3 w-full max-w-xs">
            <a
              href="https://developers.google.com/admob"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 px-4 rounded-xl bg-[#E87517] hover:bg-[#D45B0B] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <span>अधिक जाणून घ्या</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            <button
              onClick={onClose}
              disabled={!canClose}
              className={`w-full py-3 px-4 rounded-xl text-sm font-semibold transition-colors border ${
                canClose
                  ? 'border-[#CED4DA] bg-white text-[#212529] hover:bg-[#F8F9FA] cursor-pointer'
                  : 'border-transparent bg-[#E9ECEF] text-[#ADB5BD] cursor-not-allowed'
              }`}
            >
              {canClose ? 'ॲप सुरू ठेवा' : `प्रतीक्षा करा (${secondsRemaining}s)`}
            </button>
          </div>
        </div>

        <div className="bg-[#F8F9FA] px-4 py-2 text-center text-[11px] text-[#6C757D] border-t border-[#E9ECEF] flex items-center justify-center gap-1.5">
          <Info className="w-3.5 h-3.5" />
          <span>Google AdMob धोरणानुसार स्क्रीन बदलताना मर्यादित अंतराने दर्शवले जाते.</span>
        </div>
      </div>
    </div>
  );
};
