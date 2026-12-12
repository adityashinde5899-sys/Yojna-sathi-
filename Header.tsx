import React from 'react';
import { Bookmark, Home, PhoneCall, Sparkles } from 'lucide-react';
import { ViewMode } from '../types';

interface HeaderProps {
  currentView: ViewMode;
  onNavigateHome: () => void;
  onNavigateBookmarks: () => void;
  savedCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigateHome,
  onNavigateBookmarks,
  savedCount
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E2E7E1] shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
      {/* Top Banner with Helpline Alert - Premium Orange Strip */}
      <div className="bg-[#E87517] text-white text-xs py-1.5 px-3 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 truncate">
            <span className="inline-block w-2 h-2 rounded-full bg-white ring-2 ring-white/40 shrink-0" />
            <span className="font-medium text-white/95 text-[11px] sm:text-xs truncate">
              महाराष्ट्र व केंद्र शासनाच्या सर्व अधिकृत योजनांची संपूर्ण माहिती एका ठिकाणी
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0 text-[11px]">
            <a
              href="tel:18001208040"
              className="inline-flex items-center gap-1.5 text-white/95 hover:text-white transition-colors"
              title="आपले सरकार टोल फ्री"
            >
              <PhoneCall className="w-3 h-3 text-white/90" />
              <span className="hidden sm:inline text-white/90">टोल-फ्री हेल्पलाइन:</span>
              <span className="font-semibold text-white">1800-120-8040</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-3">
        {/* Brand Logo & Name */}
        <button
          onClick={onNavigateHome}
          id="yojana-saathi-brand-btn"
          className="flex items-center gap-2.5 sm:gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E87517] rounded-lg group"
        >
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#E87517] p-0.5 shadow-sm group-hover:bg-[#D45B0B] transition-colors duration-200 flex items-center justify-center">
            <div className="w-full h-full bg-[#E87517] rounded-[10px] border border-white/40 flex items-center justify-center">
              <span className="font-extrabold text-lg sm:text-xl text-white tracking-tight">य</span>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-xl sm:text-2xl text-[#17211B] tracking-tight">
                योजना साथी
              </span>
              <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-semibold bg-[#E87517]/10 text-[#C25400] border border-[#E87517]/25">
                सार्वजनिक सेवा
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-[#66736B] font-medium -mt-0.5 tracking-normal">
              सर्व सरकारी योजना एका ठिकाणी
            </p>
          </div>
        </button>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={onNavigateHome}
            id="nav-home-btn"
            className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              currentView === 'home'
                ? 'bg-[#E87517] text-white shadow-xs'
                : 'text-[#17211B] hover:bg-[#F6F7F2] border border-transparent hover:border-[#E2E7E1]'
            }`}
          >
            <Home className="w-4 h-4" />
            <span className="hidden sm:inline">मुख्य पृष्ठ</span>
          </button>

          <button
            onClick={onNavigateBookmarks}
            id="nav-bookmarks-btn"
            className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1.5 relative cursor-pointer ${
              currentView === 'saved'
                ? 'bg-[#E87517] text-white shadow-xs'
                : 'text-[#17211B] hover:bg-[#F6F7F2] border border-transparent hover:border-[#E2E7E1]'
            }`}
            title="जतन केलेल्या योजना"
          >
            <Bookmark className="w-4 h-4" />
            <span className="hidden sm:inline">जतन केलेल्या</span>
            {savedCount > 0 && (
              <span className="bg-[#C25400] text-white text-[10px] font-bold rounded-full h-4.5 min-w-4.5 px-1.5 inline-flex items-center justify-center shadow-xs">
                {savedCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
