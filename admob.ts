import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import {
  AdMob,
  AdMobError,
  AdLoadInfo,
  AdMobBannerSize,
  AppOpenAdPluginEvents,
  BannerAdOptions,
  BannerAdPluginEvents,
  BannerAdPosition,
  BannerAdSize,
  InterstitialAdPluginEvents
} from '@capacitor-community/admob';

/**
 * Google AdMob Configuration for "योजना साथी" (Yojana Saathi)
 *
 * IMPORTANT BEFORE BUILDING ANDROID APK:
 * Replace `YOUR_APP_ID_HERE` below AND in `android/app/src/main/res/values/strings.xml`
 * with your actual 10-digit AdMob App ID from the Google AdMob Console
 * (format: ca-app-pub-8133233068572576~XXXXXXXXXX).
 */
export const ADMOB_APP_ID = 'ca-app-pub-8133233068572576~7190239219';

/**
 * Verified Privacy Policy URL (referenced in AdMob App settings & Bottom Navigation)
 */
export const PRIVACY_POLICY_URL =
  'https://sites.google.com/view/yojna-sathi-privacy-policy-/home';

/**
 * Production AdMob Ad Unit IDs
 */
export const ADMOB_AD_UNITS = {
  App_Resume_Open_Ad: 'ca-app-pub-8133233068572576/8311196247',
  Bottom_Sticky_Banner: 'ca-app-pub-8133233068572576/2488023924',
  Transition_Interstitial: 'ca-app-pub-8133233068572576/1021320004',
} as const;

export const ADMOB_CONFIG = {
  APP_ID: ADMOB_APP_ID,
  PRIVACY_POLICY_URL,
  AD_UNITS: ADMOB_AD_UNITS,

  // Convenient aliases
  BANNER_AD_UNIT_ID: ADMOB_AD_UNITS.Bottom_Sticky_Banner,
  INTERSTITIAL_AD_UNIT_ID: ADMOB_AD_UNITS.Transition_Interstitial,
  APP_OPEN_AD_UNIT_ID: ADMOB_AD_UNITS.App_Resume_Open_Ad,

  // UX & AdMob Policy Safeguards
  INTERSTITIAL_COOLDOWN_MS: 60 * 1000, // Minimum 60 seconds between interstitials
  INTERSTITIAL_MIN_NAVIGATIONS: 2, // Require at least 2 natural major transitions
  APP_OPEN_COOLDOWN_MS: 60 * 1000, // Minimum 60 seconds between App Open ads
  APP_OPEN_MIN_BACKGROUND_MS: 15 * 1000, // User away in background >= 15s
  COLD_START_APP_OPEN_WINDOW_MS: 4500, // Show cold-start open ad only if loaded swiftly
};

export interface AdCreative {
  id: string;
  advertiser: string;
  headline: string;
  body: string;
  callToAction: string;
  iconBg: string;
  iconLetter: string;
  badge: string;
  targetUrl: string;
}

// Non-native web preview fallback creatives when running outside Android WebView
export const WEB_PREVIEW_CREATIVES: AdCreative[] = [
  {
    id: 'admob-preview-1',
    advertiser: 'Google Play Protect',
    headline: 'सुरक्षित ॲप्स आणि डिजिटल सेवा',
    body: 'तुमच्या स्मार्टफोनसाठी अधिकृत सुरक्षित साधने वापरा.',
    callToAction: 'अधिक माहिती',
    iconBg: '#E87517',
    iconLetter: 'G',
    badge: 'AdMob Banner',
    targetUrl: 'https://support.google.com/googleplay'
  },
  {
    id: 'admob-preview-2',
    advertiser: 'Digital Skills India',
    headline: 'नवीन डिजिटल कौशल्ये मोफत शिका',
    body: 'शासकीय व तंत्रज्ञान प्रमाणपत्र अभ्यासक्रम जाणून घ्या.',
    callToAction: 'सुरू करा',
    iconBg: '#D45B0B',
    iconLetter: 'D',
    badge: 'AdMob Banner',
    targetUrl: 'https://grow.google'
  }
];

type WebOverlayCallback = (type: 'interstitial' | 'app-open') => void;

class AdMobManager {
  private initialized = false;
  private initializingPromise: Promise<void> | null = null;
  private isNative = false;

  private lastInterstitialTime = 0;
  private lastAppOpenTime = 0;
  private backgroundTimestamp = 0;
  private navigationCount = 0;
  private appBootTimestamp = Date.now();
  private hasShownColdStartAppOpen = false;
  private currentView = 'home';

  private interstitialLoaded = false;
  private interstitialLoading = false;
  private appOpenLoaded = false;
  private appOpenLoading = false;
  private bannerVisible = false;
  private isShowingFullScreenAd = false;

  private webOverlayCallback: WebOverlayCallback | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.isNative = Capacitor.isNativePlatform();
      this.appBootTimestamp = Date.now();
      this.lastInterstitialTime = 0;
      this.lastAppOpenTime = 0;
      this.setBannerHeightPx(0);
      this.bindNetworkListeners();
    }
  }

  public isNativeRuntime(): boolean {
    return this.isNative;
  }

  public isOnline(): boolean {
    if (typeof navigator === 'undefined') return true;
    return navigator.onLine !== false;
  }

  public setCurrentView(view: string): void {
    this.currentView = view;
  }

  public setWebOverlayHandler(cb: WebOverlayCallback | null): void {
    this.webOverlayCallback = cb;
  }

  /**
   * Synchronize CSS variable `--admob-banner-height` so bottom navigation,
   * scheme cards, buttons, and footer never get overlapped by the sticky banner.
   */
  public setBannerHeightPx(heightPx: number): void {
    if (typeof document === 'undefined') return;
    const safeHeight = Math.max(0, Math.round(heightPx));
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty('--admob-banner-height', `${safeHeight}px`);
    if (this.isNative) {
      rootStyle.setProperty(
        '--admob-banner-offset',
        safeHeight > 0
          ? `calc(${safeHeight}px + env(safe-area-inset-bottom, 0px))`
          : 'env(safe-area-inset-bottom, 0px)'
      );
    } else {
      rootStyle.setProperty('--admob-banner-offset', `${safeHeight}px`);
    }
  }

  private bindNetworkListeners(): void {
    window.addEventListener('online', () => {
      if (this.isNative) {
        this.initialize().then(() => {
          void this.showBottomBanner();
          void this.preloadInterstitial();
          void this.preloadAppOpen();
        }).catch(() => {});
      }
    });

    window.addEventListener('offline', () => {
      if (this.isNative) {
        this.setBannerHeightPx(0);
      }
    });
  }

  /**
   * Initialize AdMob SDK once on native Android and attach safe event listeners.
   */
  public async initialize(): Promise<void> {
    if (!this.isNative) return;
    if (this.initialized) return;
    if (this.initializingPromise) return this.initializingPromise;

    this.initializingPromise = (async () => {
      try {
        await AdMob.initialize({
          initializeForTesting: false,
        });
        this.initialized = true;
        await this.registerNativeListeners();

        if (this.isOnline()) {
          void this.showBottomBanner();
          void this.preloadInterstitial();
          void this.preloadAppOpen();
        }
      } catch {
        // Graceful fallback: never block or crash app if AdMob fails to initialize
        this.initialized = false;
      } finally {
        this.initializingPromise = null;
      }
    })();

    return this.initializingPromise;
  }

  private async registerNativeListeners(): Promise<void> {
    try {
      // Banner lifecycle
      await AdMob.addListener(BannerAdPluginEvents.SizeChanged, (size: AdMobBannerSize) => {
        if (this.isOnline() && size && size.height > 0) {
          this.bannerVisible = true;
          this.setBannerHeightPx(size.height);
        } else {
          this.bannerVisible = false;
          this.setBannerHeightPx(0);
        }
      });

      await AdMob.addListener(BannerAdPluginEvents.FailedToLoad, (_err: AdMobError) => {
        this.bannerVisible = false;
        this.setBannerHeightPx(0);
      });

      // Interstitial lifecycle
      await AdMob.addListener(InterstitialAdPluginEvents.Loaded, (_info: AdLoadInfo) => {
        this.interstitialLoaded = true;
        this.interstitialLoading = false;
      });

      await AdMob.addListener(InterstitialAdPluginEvents.FailedToLoad, (_err: AdMobError) => {
        this.interstitialLoaded = false;
        this.interstitialLoading = false;
      });

      await AdMob.addListener(InterstitialAdPluginEvents.Showed, () => {
        this.isShowingFullScreenAd = true;
        this.interstitialLoaded = false;
      });

      await AdMob.addListener(InterstitialAdPluginEvents.Dismissed, () => {
        this.releaseFullScreenGuard();
        this.lastInterstitialTime = Date.now();
        this.navigationCount = 0;
        // Preload next interstitial silently in background
        setTimeout(() => {
          void this.preloadInterstitial();
        }, 1500);
      });

      await AdMob.addListener(InterstitialAdPluginEvents.FailedToShow, () => {
        this.releaseFullScreenGuard();
        this.interstitialLoaded = false;
        setTimeout(() => {
          void this.preloadInterstitial();
        }, 3000);
      });

      // App Open lifecycle
      await AdMob.addListener(AppOpenAdPluginEvents.Loaded, (_info: AdLoadInfo) => {
        this.appOpenLoaded = true;
        this.appOpenLoading = false;

        // Cold-start open ad: only if loaded within initial launch window, on home, and not yet shown
        const withinColdWindow =
          Date.now() - this.appBootTimestamp <= ADMOB_CONFIG.COLD_START_APP_OPEN_WINDOW_MS;
        if (
          !this.hasShownColdStartAppOpen &&
          withinColdWindow &&
          this.currentView === 'home' &&
          !this.isShowingFullScreenAd &&
          this.isOnline()
        ) {
          this.hasShownColdStartAppOpen = true;
          void this.tryShowAppOpen(this.currentView, 'cold-start');
        }
      });

      await AdMob.addListener(AppOpenAdPluginEvents.FailedToLoad, () => {
        this.appOpenLoaded = false;
        this.appOpenLoading = false;
      });

      await AdMob.addListener(AppOpenAdPluginEvents.Opened, () => {
        this.isShowingFullScreenAd = true;
        this.appOpenLoaded = false;
      });

      await AdMob.addListener(AppOpenAdPluginEvents.Closed, () => {
        this.releaseFullScreenGuard();
        this.lastAppOpenTime = Date.now();
        this.backgroundTimestamp = 0;
        // Preload next App Open ad in background
        setTimeout(() => {
          void this.preloadAppOpen();
        }, 2000);
      });

      await AdMob.addListener(AppOpenAdPluginEvents.FailedToShow, () => {
        this.releaseFullScreenGuard();
        this.appOpenLoaded = false;
      });

      // Native Android background/resume detection for App_Resume_Open_Ad
      await CapApp.addListener('appStateChange', ({ isActive }) => {
        if (!isActive) {
          if (!this.isShowingFullScreenAd) {
            this.backgroundTimestamp = Date.now();
          }
          return;
        }

        // Returned to foreground
        if (this.isShowingFullScreenAd) return;
        void this.tryShowAppOpen(this.currentView, 'resume');
      });
    } catch {
      // Fail gracefully
    }
  }

  private releaseFullScreenGuard(): void {
    // Delay slightly so Android resume events fired right as ad closes do not re-trigger App Open Ad
    setTimeout(() => {
      this.isShowingFullScreenAd = false;
    }, 1500);
  }

  /**
   * Bottom_Sticky_Banner: Display cleanly at the bottom without overlapping UI
   */
  public async showBottomBanner(): Promise<void> {
    if (!this.isNative || !this.initialized || !this.isOnline()) return;
    if (this.bannerVisible) return;

    try {
      const options: BannerAdOptions = {
        adId: ADMOB_AD_UNITS.Bottom_Sticky_Banner,
        adSize: BannerAdSize.ADAPTIVE_BANNER,
        position: BannerAdPosition.BOTTOM_CENTER,
        margin: 0,
        isTesting: false,
      };
      await AdMob.showBanner(options);
    } catch {
      this.bannerVisible = false;
      this.setBannerHeightPx(0);
    }
  }

  public async hideBottomBanner(): Promise<void> {
    if (!this.isNative || !this.initialized) return;
    try {
      await AdMob.hideBanner();
      this.bannerVisible = false;
      this.setBannerHeightPx(0);
    } catch {
      // Ignore
    }
  }

  /**
   * Preload Transition_Interstitial in background
   */
  public async preloadInterstitial(): Promise<void> {
    if (!this.isNative || !this.initialized || !this.isOnline()) return;
    if (this.interstitialLoaded || this.interstitialLoading) return;

    this.interstitialLoading = true;
    try {
      await AdMob.prepareInterstitial({
        adId: ADMOB_AD_UNITS.Transition_Interstitial,
        isTesting: false,
      });
      this.interstitialLoaded = true;
    } catch {
      this.interstitialLoaded = false;
    } finally {
      this.interstitialLoading = false;
    }
  }

  /**
   * Transition_Interstitial: Triggered only on natural screen transitions
   * with cooldown (60s) and navigation count guard.
   */
  public recordNavigation(currentView: string, targetView: string): boolean {
    this.navigationCount++;

    const isNaturalTransition =
      (currentView === 'home' && targetView === 'scheme-detail') ||
      (currentView === 'category' && targetView === 'scheme-detail') ||
      (currentView === 'home' && targetView === 'category') ||
      (currentView === 'category' && targetView === 'category') ||
      (currentView === 'category' && targetView === 'home') ||
      (currentView === 'saved' && targetView === 'home');

    if (!isNaturalTransition || !this.isOnline() || this.isShowingFullScreenAd) {
      return false;
    }

    const now = Date.now();
    const cooldownElapsed =
      this.lastInterstitialTime === 0 ||
      now - this.lastInterstitialTime >= ADMOB_CONFIG.INTERSTITIAL_COOLDOWN_MS;

    const eligible =
      this.navigationCount >= ADMOB_CONFIG.INTERSTITIAL_MIN_NAVIGATIONS &&
      cooldownElapsed;

    if (!eligible) {
      if (this.isNative && !this.interstitialLoaded) {
        void this.preloadInterstitial();
      }
      return false;
    }

    if (this.isNative) {
      if (this.interstitialLoaded) {
        this.isShowingFullScreenAd = true;
        this.lastInterstitialTime = now;
        this.navigationCount = 0;
        AdMob.showInterstitial().catch(() => {
          this.releaseFullScreenGuard();
          this.interstitialLoaded = false;
        });
      } else {
        // Not ready yet: load silently in background without blocking user navigation
        void this.preloadInterstitial();
      }
      // Return false so Web fallback modal does not duplicate native Interstitial
      return false;
    }

    // Web preview fallback
    this.lastInterstitialTime = now;
    this.navigationCount = 0;
    if (this.webOverlayCallback) {
      this.webOverlayCallback('interstitial');
      return false;
    }
    return true;
  }

  public markInterstitialShown(): void {
    this.lastInterstitialTime = Date.now();
    this.navigationCount = 0;
  }

  /**
   * Preload App_Resume_Open_Ad in background
   */
  public async preloadAppOpen(): Promise<void> {
    if (!this.isNative || !this.initialized || !this.isOnline()) return;
    if (this.appOpenLoaded || this.appOpenLoading) return;

    this.appOpenLoading = true;
    try {
      await AdMob.loadAppOpen({
        adId: ADMOB_AD_UNITS.App_Resume_Open_Ad,
      });
      this.appOpenLoaded = true;
    } catch {
      this.appOpenLoaded = false;
    } finally {
      this.appOpenLoading = false;
    }
  }

  public checkAppOpenEligibility(currentView: string): boolean {
    if (!this.isOnline() || this.isShowingFullScreenAd) return false;
    // Never interrupt while actively reading a scheme detail
    if (currentView === 'scheme-detail') return false;
    if (!this.backgroundTimestamp) return false;

    const now = Date.now();
    const timeInBackground = now - this.backgroundTimestamp;
    const cooldownElapsed =
      this.lastAppOpenTime === 0 ||
      now - this.lastAppOpenTime >= ADMOB_CONFIG.APP_OPEN_COOLDOWN_MS;

    return (
      timeInBackground >= ADMOB_CONFIG.APP_OPEN_MIN_BACKGROUND_MS &&
      cooldownElapsed
    );
  }

  public async tryShowAppOpen(
    currentView: string,
    trigger: 'cold-start' | 'resume'
  ): Promise<boolean> {
    if (!this.isOnline() || this.isShowingFullScreenAd) return false;

    if (trigger === 'resume' && !this.checkAppOpenEligibility(currentView)) {
      return false;
    }

    if (this.isNative) {
      try {
        const { value: isLoaded } = await AdMob.isAppOpenLoaded({
          adId: ADMOB_AD_UNITS.App_Resume_Open_Ad,
        });
        if (!isLoaded) {
          void this.preloadAppOpen();
          return false;
        }
        this.isShowingFullScreenAd = true;
        this.lastAppOpenTime = Date.now();
        this.backgroundTimestamp = 0;
        await AdMob.showAppOpen({
          adId: ADMOB_AD_UNITS.App_Resume_Open_Ad,
        });
        return true;
      } catch {
        this.releaseFullScreenGuard();
        this.appOpenLoaded = false;
        return false;
      }
    }

    // Web preview fallback
    this.lastAppOpenTime = Date.now();
    this.backgroundTimestamp = 0;
    return true;
  }

  public markAppOpenShown(): void {
    this.lastAppOpenTime = Date.now();
    this.backgroundTimestamp = 0;
  }

  public markBackground(): void {
    if (!this.isShowingFullScreenAd) {
      this.backgroundTimestamp = Date.now();
    }
  }
}

export const admobService = new AdMobManager();
