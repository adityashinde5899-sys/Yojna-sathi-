import React, { useState, useEffect, useRef } from 'react';
import { Info, ExternalLink, WifiOff } from 'lucide-react';
const ADMOB_AD_UNITS: any = {};
const WEB_PREVIEW_CREATIVES: any = {};
const admobService: any = {
  showBanner: async () => {},
  hideBanner: async () => {},
  removeBanner: async () => {},
};
export const AdMobBanner: React.FC = () => {
  const [creativeIndex, setCreativeIndex] = useState(0);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [adLoaded, setAdLoaded] = useState(true);
  const isNative = admobService.isNativeRuntime();
  const bannerRef = useRef<HTMLElement | null>(null);

  // Initialize native AdMob SDK once on mount (graceful no-op on web)
  useEffect(() => {
    if (isNative) {
      void admobService.initialize();
    }
  }, [isNative]);

  // Monitor network status cleanly so offline state never crashes or blocks UI
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setAdLoaded(true);
    };
    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Measure web preview banner height and expose via --admob-banner-height
  // so mobile bottom navigation and page content never overlap with the banner
  useEffect(() => {
    if (isNative) return;

    const updateHeight = () => {
      if (bannerRef.current) {
        admobService.setBannerHeightPx(bannerRef.current.offsetHeight);
      } else {
        admobService.setBannerHeightPx(0);
      }
    };

    updateHeight();

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && bannerRef.current) {
      observer = new ResizeObserver(() => updateHeight());
      observer.observe(bannerRef.current);
    }

    return () => {
      observer?.disconnect();
      admobService.setBannerHeightPx(0);
    };
  }, [isNative, isOnline, adLoaded]);

  // Gentle rotation cycle on web preview (60s)
  useEffect(() => {
    if (isNative || !isOnline) return;

    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        setCreativeIndex((prev) => (prev + 1) % WEB_PREVIEW_CREATIVES.length);
      }
    }, 60000);

    return () => clearInterval(interval);
  }, [isNative, isOnline]);

  // On native Android, Google AdMob SDK renders the native Bottom_Sticky_Banner directly.
  // Do not draw a duplicate HTML banner over the native AdView.
  if (isNative) {
    return null;
  }

  const currentAd = WEB_PREVIEW_CREATIVES[creativeIndex];

  // Offline / failed-to-load graceful fallback on web
  if (!isOnline || !adLoaded) {
    return (
      <aside
        ref={bannerRef}
        aria-label="Google AdMob Adaptive Banner"
        id="admob-adaptive-banner-container"
        className="fixed left-0 right-0 z-30 bottom-0 bg-[#F6F7F2] border-t border-[#E2E7E1] py-1 px-3 pb-[calc(0.25rem+env(safe-area-inset-bottom,0px))] flex items-center justify-center text-[11px] text-[#66736B]"
      >
        <div className="flex items-center gap-1.5 opacity-80">
          <WifiOff className="w-3.5 h-3.5" />
          <span>ऑफलाइन मोड (योजना माहिती सुरू आहे)</span>
        </div>
      </aside>
    );
  }

  return (
    <aside
      ref={bannerRef}
      aria-label="Google AdMob Adaptive Banner Ad"
      id="admob-adaptive-banner-container"
      className="fixed left-0 right-0 z-30 bottom-0 bg-[#FFFFFF] border-t border-[#E2E7E1] pb-[env(safe-area-inset-bottom,0px)] shadow-[0_-2px_10px_rgba(0,0,0,0.05)] transition-all duration-200"
    >
      <div className="max-w-4xl mx-auto px-2 sm:px-4 py-1.5 flex items-center justify-between gap-2 min-h-[50px] sm:min-h-[56px]">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="shrink-0 flex flex-col items-start">
            <span className="bg-[#E9ECEF] text-[#495057] text-[9px] font-bold px-1.5 py-0.5 rounded border border-[#CED4DA] tracking-wider uppercase">
              Ad
            </span>
            <span className="text-[8px] text-[#868E96] font-mono mt-0.5 hidden md:inline">
              {ADMOB_AD_UNITS.Bottom_Sticky_Banner.slice(-10)}
            </span>
          </div>

          <div
            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-xs ${
              creativeIndex === 0 ? 'bg-[#E87517]' : 'bg-[#D45B0B]'
            }`}
          >
            {currentAd.iconLetter}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h4 className="text-xs sm:text-sm font-bold text-[#17211B] truncate">
                {currentAd.headline}
              </h4>
              <span className="text-[10px] text-[#E87517] font-semibold hidden lg:inline">
                • {currentAd.advertiser}
              </span>
            </div>
            <p className="text-[10px] sm:text-xs text-[#66736B] truncate">
              {currentAd.body}
            </p>
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-2">
          <a
            href={typeof currentAd.targetUrl === 'string' && /^https:\/\//i.test(currentAd.targetUrl) ? currentAd.targetUrl : '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-lg bg-[#E87517] hover:bg-[#D45B0B] text-white text-xs font-bold transition-colors shadow-xs flex items-center gap-1"
          >
            <span>{currentAd.callToAction}</span>
            <ExternalLink className="w-3 h-3 hidden sm:inline" />
          </a>

          <span
            title={`Google AdMob Unit: ${ADMOB_AD_UNITS.Bottom_Sticky_Banner}`}
            className="text-[#ADB5BD] hover:text-[#495057] cursor-help p-1"
          >
            <Info className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </aside>
  );
};
