import React, { useState, useEffect, useMemo, useCallback, useDeferredValue } from 'react';
import {
  Search,
  Sparkles,
  ArrowRight,
  Bookmark,
  ShieldCheck,
  CheckCircle2,
  Home as HomeIcon,
  Layers,
  ArrowLeft,
  Filter,
  Check,
  Building,
  PhoneCall,
  Lock
} from 'lucide-react';
import { Header } from './Header';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SearchBar } from './SearchBar';
import { CategoryGrid } from './CategoryGrid';
import { SchemeCard } from './SchemeCard';
import { SchemeDetail } from './SchemeDetail';
import { BookmarksView } from './BookmarksView';
import { Footer } from './Footer';
import { AdMobBanner } from './AdMobBanner';
import { AdMobInterstitial } from './AdMobInterstitial';
import { AdMobAppOpen } from './AdMobAppOpen';
import { admobService, PRIVACY_POLICY_URL } from './admob';
import { CATEGORIES } from './categories';
import { Scheme, ViewMode } from './types';
const ALL_SCHEMES: Scheme[] = [];
const getSchemesByCategory = (_categoryId: string): Scheme[] => [];
const getSchemeById = (_id: string): Scheme | undefined => undefined;
const getPopularSchemes = (): Scheme[] => [];
const searchSchemes = (_query: string, _categoryId?: string): Scheme[] => [];
export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('home');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [selectedScheme, setSelectedScheme] = useState<Scheme | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [levelFilter, setLevelFilter] = useState<'all' | 'maharashtra' | 'central'>('all');
  const [visibleCount, setVisibleCount] = useState(24);
  const [showInterstitial, setShowInterstitial] = useState(false);
  const [showAppOpen, setShowAppOpen] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('yojana_saathi_bookmarks');
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (id): id is string => typeof id === 'string' && id.length > 0 && id.length <= 128
        );
      }
      return [];
    } catch {
      return [];
    }
  });

  // Keep AdMob service aware of active viewMode
  useEffect(() => {
    admobService.setCurrentView(viewMode);
  }, [viewMode]);

  // App Open Ad: detect when web preview returns to foreground (native Android handled via CapApp appStateChange in admobService)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        admobService.markBackground();
      } else if (document.visibilityState === 'visible' && !admobService.isNativeRuntime()) {
        if (admobService.checkAppOpenEligibility(viewMode)) {
          setShowAppOpen(true);
          admobService.markAppOpenShown();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [viewMode]);

  // Native Android hardware back button & status bar styling
  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      try {
        StatusBar.setBackgroundColor({ color: '#E87517' }).catch(() => {});
        StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
      } catch {
        // Ignored in non-supporting runtime
      }

      const backListener = CapApp.addListener('backButton', () => {
        if (selectedScheme) {
          setSelectedScheme(null);
        } else if (viewMode !== 'home') {
          setViewMode('home');
          setSelectedCategoryId(null);
        } else {
          CapApp.exitApp();
        }
      });

      return () => {
        backListener.then(sub => sub.remove()).catch(() => {});
      };
    }
  }, [selectedScheme, viewMode]);

  const handleCloseInterstitial = useCallback(() => {
    setShowInterstitial(false);
    admobService.markInterstitialShown();
  }, []);

  const handleCloseAppOpen = useCallback(() => {
    setShowAppOpen(false);
  }, []);

  // Reset visibleCount whenever category, level, or search changes
  useEffect(() => {
    setVisibleCount(24);
  }, [selectedCategoryId, levelFilter, deferredSearchQuery]);

  // Persist bookmarks
  useEffect(() => {
    try {
      localStorage.setItem('yojana_saathi_bookmarks', JSON.stringify(bookmarkedIds));
    } catch {
      // ignore
    }
  }, [bookmarkedIds]);

  const toggleBookmark = useCallback((schemeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setBookmarkedIds((prev) =>
      prev.includes(schemeId) ? prev.filter((id) => id !== schemeId) : [...prev, schemeId]
    );
  }, []);

  const clearAllBookmarks = useCallback(() => {
    setBookmarkedIds([]);
  }, []);

  // Filtered schemes computation using deferred search query
  const filteredSchemes = useMemo(() => {
    let result = ALL_SCHEMES;

    if (deferredSearchQuery.trim()) {
      result = searchSchemes(deferredSearchQuery, selectedCategoryId || undefined);
    } else if (selectedCategoryId) {
      result = getSchemesByCategory(selectedCategoryId);
    }

    if (levelFilter === 'maharashtra') {
      result = result.filter((s) => s.level.includes('महाराष्ट्र'));
    } else if (levelFilter === 'central') {
      result = result.filter((s) => s.level === 'केंद्र शासन');
    }

    return result;
  }, [deferredSearchQuery, selectedCategoryId, levelFilter]);

  const bookmarkedSchemes = useMemo(() => {
    return ALL_SCHEMES.filter((s) => bookmarkedIds.includes(s.id));
  }, [bookmarkedIds]);

  const popularSchemes = useMemo(() => {
    return getPopularSchemes().slice(0, 6);
  }, []);

  const activeCategory = useMemo(() => {
    return selectedCategoryId ? CATEGORIES.find((c) => c.id === selectedCategoryId) : null;
  }, [selectedCategoryId]);

  // Navigation handlers with instant scroll to eliminate navigation delay
  const handleSelectCategory = useCallback((categoryId: string) => {
    // Check if natural transition is eligible for AdMob interstitial (respects frequency capping)
    if (admobService.recordNavigation(viewMode, 'category')) {
      setShowInterstitial(true);
    }
    setSelectedCategoryId(categoryId);
    setSelectedScheme(null);
    setViewMode('category');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [viewMode]);

  const handleSelectScheme = useCallback((scheme: Scheme) => {
    if (admobService.recordNavigation(viewMode, 'scheme-detail')) {
      setShowInterstitial(true);
    }
    setSelectedScheme(scheme);
    setViewMode('scheme-detail');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [viewMode]);

  const handleNavigateHome = useCallback(() => {
    // Check if natural transition is eligible for AdMob interstitial (respects frequency capping)
    if (admobService.recordNavigation(viewMode, 'home')) {
      setShowInterstitial(true);
    }
    setSelectedScheme(null);
    setSelectedCategoryId(null);
    setSearchQuery('');
    setViewMode('home');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [viewMode]);

  const handleNavigateBookmarks = useCallback(() => {
    setSelectedScheme(null);
    setViewMode('saved');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <div className="min-h-screen bg-[#F6F7F2] text-[#17211B] flex flex-col font-sans selection:bg-[#E87517]/25 selection:text-[#C25400]">
      {/* Sticky Header */}
      <Header
        currentView={viewMode}
        onNavigateHome={handleNavigateHome}
        onNavigateBookmarks={handleNavigateBookmarks}
        savedCount={bookmarkedIds.length}
      />

      {/* Main Content Area - Dynamic bottom padding so sticky banner and mobile nav never cover content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4 sm:pt-6 pb-[calc(6rem+var(--admob-banner-offset,0px))] sm:pb-[calc(3.5rem+var(--admob-banner-offset,0px))]">
        {/* =================================================================== */}
        {/* VIEW 1: SCHEME DETAIL VIEW */}
        {/* =================================================================== */}
        {viewMode === 'scheme-detail' && selectedScheme && (
          <SchemeDetail
            scheme={selectedScheme}
            onBack={() => {
              if (selectedCategoryId) {
                setViewMode('category');
              } else {
                setViewMode('home');
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            isBookmarked={bookmarkedIds.includes(selectedScheme.id)}
            onToggleBookmark={toggleBookmark}
          />
        )}

        {/* =================================================================== */}
        {/* VIEW 2: SAVED / BOOKMARKS VIEW */}
        {/* =================================================================== */}
        {viewMode === 'saved' && (
          <BookmarksView
            bookmarkedSchemes={bookmarkedSchemes}
            onSelectScheme={handleSelectScheme}
            onClearAll={clearAllBookmarks}
            onToggleBookmark={toggleBookmark}
            onBackHome={handleNavigateHome}
          />
        )}

        {/* =================================================================== */}
        {/* VIEW 3: CATEGORY VIEW */}
        {/* =================================================================== */}
        {viewMode === 'category' && activeCategory && (
          <div className="w-full pb-16">
            {/* Category Header */}
            <div className="bg-[#FFFFFF] rounded-2xl border border-[#E2E7E1] p-5 sm:p-7 shadow-[0_2px_4px_rgba(0,0,0,0.02)] mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <button
                    onClick={handleNavigateHome}
                    className="p-2.5 rounded-xl bg-[#F6F7F2] border border-[#E2E7E1] hover:bg-[#E2E7E1]/50 text-[#17211B] transition-colors shrink-0 cursor-pointer"
                    title="मुख्य पानावर परत जा"
                  >
                    <ArrowLeft className="w-4 h-4 text-[#E87517]" />
                  </button>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h1 className="text-2xl sm:text-3xl font-black text-[#17211B]">
                        {activeCategory.name}
                      </h1>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#E87517]/10 text-[#C25400] border border-[#E87517]/25">
                        {filteredSchemes.length} योजना
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#66736B] font-medium mt-0.5">
                      {activeCategory.englishName} • {activeCategory.badgeText}
                    </p>
                    <p className="text-xs sm:text-sm text-[#17211B]/80 mt-2 max-w-2xl leading-relaxed">
                      {activeCategory.description}
                    </p>
                  </div>
                </div>

                {/* Level Filter Pills */}
                <div className="flex items-center gap-1.5 bg-[#F6F7F2] p-1 rounded-xl self-start sm:self-auto text-xs font-semibold border border-[#E2E7E1]">
                  <button
                    onClick={() => setLevelFilter('all')}
                    className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                      levelFilter === 'all'
                        ? 'bg-[#E87517] text-white shadow-xs'
                        : 'text-[#66736B] hover:text-[#17211B]'
                    }`}
                  >
                    सर्व योजना
                  </button>
                  <button
                    onClick={() => setLevelFilter('maharashtra')}
                    className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                      levelFilter === 'maharashtra'
                        ? 'bg-[#E87517] text-white shadow-xs'
                        : 'text-[#66736B] hover:text-[#17211B]'
                    }`}
                  >
                    महाराष्ट्र शासन
                  </button>
                  <button
                    onClick={() => setLevelFilter('central')}
                    className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                      levelFilter === 'central'
                        ? 'bg-[#E87517] text-white shadow-xs'
                        : 'text-[#66736B] hover:text-[#17211B]'
                    }`}
                  >
                    केंद्र शासन
                  </button>
                </div>
              </div>
            </div>

            {/* Schemes Grid in Selected Category */}
            {filteredSchemes.length === 0 ? (
              <div className="bg-[#FFFFFF] rounded-2xl border border-[#E2E7E1] p-8 text-center shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
                <p className="text-[#17211B] font-medium text-sm">
                  निवडलेल्या निकषांनुसार कोणतीही योजना सापडली नाही.
                </p>
                <button
                  onClick={() => setLevelFilter('all')}
                  className="mt-3 text-xs font-bold text-[#E87517] hover:underline cursor-pointer"
                >
                  सर्व योजना पाहा
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredSchemes.slice(0, visibleCount).map((scheme) => (
                    <SchemeCard
                      key={scheme.id}
                      scheme={scheme}
                      onSelect={handleSelectScheme}
                      isBookmarked={bookmarkedIds.includes(scheme.id)}
                      onToggleBookmark={toggleBookmark}
                    />
                  ))}
                </div>

                {filteredSchemes.length > visibleCount && (
                  <div className="mt-8 text-center">
                    <button
                      onClick={() => setVisibleCount((prev) => prev + 24)}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#E87517] hover:bg-[#D45B0B] text-white font-bold text-sm shadow-xs transition duration-150 cursor-pointer"
                    >
                      <span>अधिक योजना पाहा (+{Math.min(24, filteredSchemes.length - visibleCount)})</span>
                    </button>
                    <p className="text-xs text-[#66736B] mt-2 font-medium">
                      {Math.min(visibleCount, filteredSchemes.length)} / {filteredSchemes.length} योजना दाखवत आहे
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* =================================================================== */}
        {/* VIEW 4: HOME VIEW (Dashboard with Search & Categories) */}
        {/* =================================================================== */}
        {viewMode === 'home' && (
          <div className="space-y-8">
            {/* Hero Banner with Premium Orange Theme */}
            <div className="relative overflow-hidden bg-gradient-to-br from-[#E87517] via-[#D45B0B] to-[#C25400] text-white rounded-2xl sm:rounded-3xl p-6 sm:p-10 shadow-sm border border-[#E87517]/30">
              <div className="relative z-10 max-w-3xl">
                <div className="inline-flex items-center gap-1.5 bg-[#FFFFFF]/15 border border-[#FFFFFF]/25 px-3 py-1 rounded-full text-xs font-bold text-[#FFFFFF] mb-3 backdrop-blur-xs">
                  <Sparkles className="w-3.5 h-3.5 text-[#FED7AA]" />
                  <span>सर्व सरकारी योजना एका ठिकाणी • घरबसल्या अर्ज मार्गदर्शक</span>
                </div>

                <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
                  सरकारी योजनांची अचूक माहिती <br className="hidden sm:inline" />
                  आणि <span className="text-[#FED7AA]">घरबसल्या अर्ज</span> करण्याची सोपी पद्धत
                </h1>

                <p className="text-white/90 text-xs sm:text-base mt-3 leading-relaxed max-w-2xl font-normal">
                  शेतकरी, महिला, विद्यार्थी, उद्योजक, ज्येष्ठ नागरिक आणि दिव्यांगांसाठी केंद्र व महाराष्ट्र शासनाच्या अधिकृत योजनांचे सविस्तर निकष, आवश्यक कागदपत्रे आणि थेट अधिकृत पोर्टल लिंक्स.
                </p>

                {/* Quick Trust Highlights */}
                <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-semibold text-white/95">
                  <div className="flex items-center gap-1.5 bg-[#FFFFFF]/15 px-3 py-1.5 rounded-lg border border-white/20">
                    <CheckCircle2 className="w-4 h-4 text-[#FED7AA] shrink-0" />
                    <span>१००% अधिकृत सरकारी लिंक्स</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-[#FFFFFF]/15 px-3 py-1.5 rounded-lg border border-white/20">
                    <CheckCircle2 className="w-4 h-4 text-[#FED7AA] shrink-0" />
                    <span>घरबसल्या अर्ज मार्गदर्शक</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-[#FFFFFF]/15 px-3 py-1.5 rounded-lg border border-white/20">
                    <CheckCircle2 className="w-4 h-4 text-[#FED7AA] shrink-0" />
                    <span>आवश्यक कागदपत्रांची यादी</span>
                  </div>
                </div>
              </div>

              {/* Decorative Subtle Geometry */}
              <div className="absolute -right-12 -bottom-12 w-64 h-64 rounded-full bg-[#F97316]/30 blur-3xl pointer-events-none" />
              <div className="absolute right-4 top-2 text-white/10 font-black text-9xl select-none pointer-events-none hidden lg:block">
                य
              </div>
            </div>

            {/* Search Section */}
            <div className="bg-[#FFFFFF] rounded-2xl border border-[#E2E7E1] p-4 sm:p-6 shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
              <SearchBar
                query={searchQuery}
                onQueryChange={setSearchQuery}
                selectedCategory={selectedCategoryId}
                onSelectCategory={setSelectedCategoryId}
                totalResultsCount={ALL_SCHEMES.length}
              />
            </div>

            {/* If Search is Active, show search results grid */}
            {searchQuery.trim() || selectedCategoryId ? (
              <section className="pt-2">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-[#17211B]">
                    शोध निकाल ({filteredSchemes.length} योजना सापडल्या)
                  </h2>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategoryId(null);
                    }}
                    className="text-xs font-bold text-[#E87517] hover:underline cursor-pointer"
                  >
                    सर्व वर्गवाऱ्या पाहा
                  </button>
                </div>

                {filteredSchemes.length === 0 ? (
                  <div className="bg-[#FFFFFF] rounded-2xl border border-[#E2E7E1] p-8 text-center shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
                    <p className="text-[#17211B] font-medium text-sm">
                      "{searchQuery}" या शब्दासाठी कोणतीही योजना सापडली नाही.
                    </p>
                    <p className="text-xs text-[#66736B] mt-1">
                      कृपया इतर शब्द वापरून शोधा किंवा मुख्य वर्गवारी निवडा.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredSchemes.slice(0, visibleCount).map((scheme) => (
                        <SchemeCard
                          key={scheme.id}
                          scheme={scheme}
                          onSelect={handleSelectScheme}
                          isBookmarked={bookmarkedIds.includes(scheme.id)}
                          onToggleBookmark={toggleBookmark}
                        />
                      ))}
                    </div>

                    {filteredSchemes.length > visibleCount && (
                      <div className="mt-8 text-center">
                        <button
                          onClick={() => setVisibleCount((prev) => prev + 24)}
                          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#E87517] hover:bg-[#D45B0B] text-white font-bold text-sm shadow-xs transition duration-150 cursor-pointer"
                        >
                          <span>अधिक निकाल पाहा (+{Math.min(24, filteredSchemes.length - visibleCount)})</span>
                        </button>
                        <p className="text-xs text-[#66736B] mt-2 font-medium">
                          {Math.min(visibleCount, filteredSchemes.length)} / {filteredSchemes.length} योजना दाखवत आहे
                        </p>
                      </div>
                    )}
                  </>
                )}
              </section>
            ) : (
              <>
                {/* All 8 Categories Grid */}
                <CategoryGrid onSelectCategory={handleSelectCategory} />

                {/* Popular Schemes Showcase */}
                <section className="pt-2">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-black text-[#17211B] flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-[#E87517]" />
                        <span>अतिशय लोकप्रिय व महत्त्वाच्या योजना</span>
                      </h2>
                      <p className="text-xs sm:text-sm text-[#66736B] mt-0.5 font-medium">
                        महाराष्ट्रातील नागरिकांकडून सर्वाधिक अर्ज केल्या जाणाऱ्या प्रमुख योजना
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {popularSchemes.map((scheme) => (
                      <SchemeCard
                        key={scheme.id}
                        scheme={scheme}
                        onSelect={handleSelectScheme}
                        isBookmarked={bookmarkedIds.includes(scheme.id)}
                        onToggleBookmark={toggleBookmark}
                      />
                    ))}
                  </div>
                </section>
              </>
            )}
          </div>
        )}
      </main>

      {/* Mobile Sticky Bottom Navigation positioned cleanly above Bottom_Sticky_Banner */}
      <nav className="sm:hidden fixed bottom-[var(--admob-banner-offset,0px)] left-0 right-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-t border-[#E2E7E1] py-2 px-2 flex items-center justify-around shadow-[0_-2px_10px_rgba(0,0,0,0.04)] transition-[bottom] duration-150">
        <button
          onClick={handleNavigateHome}
          className={`flex flex-col items-center gap-0.5 text-[10px] font-medium cursor-pointer ${
            viewMode === 'home' && !selectedCategoryId ? 'text-[#E87517] font-bold' : 'text-[#66736B]'
          }`}
        >
          <HomeIcon className="w-5 h-5" />
          <span>मुख्य पृष्ठ</span>
        </button>

        <button
          onClick={() => {
            if (viewMode !== 'home') {
              handleNavigateHome();
            }
            window.scrollTo({ top: 350, behavior: 'smooth' });
          }}
          className="flex flex-col items-center gap-0.5 text-[10px] font-medium text-[#66736B] cursor-pointer"
        >
          <Layers className="w-5 h-5" />
          <span>वर्गवारी</span>
        </button>

        <button
          onClick={() => {
            handleNavigateHome();
            const el = document.getElementById('global-yojana-search-input');
            el?.focus();
          }}
          className="flex flex-col items-center gap-0.5 text-[10px] font-medium text-[#66736B] cursor-pointer"
        >
          <Search className="w-5 h-5" />
          <span>शोध</span>
        </button>

        <button
          onClick={handleNavigateBookmarks}
          className={`flex flex-col items-center gap-0.5 text-[10px] font-medium relative cursor-pointer ${
            viewMode === 'saved' ? 'text-[#E87517] font-bold' : 'text-[#66736B]'
          }`}
        >
          <Bookmark className="w-5 h-5" />
          <span>जतन</span>
          {bookmarkedIds.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-[#E87517] text-white rounded-full text-[9px] w-4 h-4 flex items-center justify-center font-bold">
              {bookmarkedIds.length}
            </span>
          )}
        </button>

        <a
          href={PRIVACY_POLICY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center gap-0.5 text-[10px] font-medium text-[#66736B] hover:text-[#E87517] transition-colors cursor-pointer"
        >
          <Lock className="w-5 h-5" />
          <span>गोपनीयता धोरण</span>
        </a>
      </nav>

      {/* Footer */}
      <Footer />

      {/* Google AdMob Sticky Adaptive Banner Ad (Fixed at bottom, non-overlapping) */}
      <AdMobBanner />

      {/* Google AdMob Interstitial Ad (Triggered strictly on natural screen transitions, capped frequency) */}
      <AdMobInterstitial
        isOpen={showInterstitial}
        onClose={handleCloseInterstitial}
      />

      {/* Google AdMob App Open Ad (Triggered only when returning to foreground, capped frequency) */}
      <AdMobAppOpen
        isOpen={showAppOpen}
        onClose={handleCloseAppOpen}
      />
    </div>
  );
}
