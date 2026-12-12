import React from 'react';
import { Bookmark, ArrowLeft, Trash2, ArrowRight, Sparkles } from 'lucide-react';
import { Scheme } from '../types';
import { SchemeCard } from './SchemeCard';

interface BookmarksViewProps {
  bookmarkedSchemes: Scheme[];
  onSelectScheme: (scheme: Scheme) => void;
  onClearAll: () => void;
  onToggleBookmark: (schemeId: string, e: React.MouseEvent) => void;
  onBackHome: () => void;
}

export const BookmarksView: React.FC<BookmarksViewProps> = ({
  bookmarkedSchemes,
  onSelectScheme,
  onClearAll,
  onToggleBookmark,
  onBackHome
}) => {
  return (
    <div className="w-full pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackHome}
            id="bookmarks-back-btn"
            className="p-2.5 rounded-xl bg-[#FFFFFF] border border-[#E2E7E1] hover:bg-[#F6F7F2] text-[#17211B] transition-colors shadow-xs cursor-pointer"
            title="मुख्य पानावर जा"
          >
            <ArrowLeft className="w-4 h-4 text-[#E87517]" />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#17211B] flex items-center gap-2">
              <Bookmark className="w-5 h-5 text-[#E87517] fill-current" />
              <span>जतन केलेल्या योजना ({bookmarkedSchemes.length})</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#66736B] mt-0.5 font-medium">
              तुम्ही नंतर अर्ज करण्यासाठी किंवा वाचण्यासाठी जतन केलेल्या योजनांची यादी
            </p>
          </div>
        </div>

        {bookmarkedSchemes.length > 0 && (
          <button
            onClick={onClearAll}
            id="clear-all-bookmarks-btn"
            className="self-start sm:self-auto text-xs font-semibold text-rose-700 hover:text-rose-800 hover:bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-200 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>सर्व जतन केलेले हटवा</span>
          </button>
        )}
      </div>

      {/* Content */}
      {bookmarkedSchemes.length === 0 ? (
        <div className="bg-[#FFFFFF] rounded-2xl border border-[#E2E7E1] p-8 sm:p-12 text-center max-w-lg mx-auto shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
          <div className="w-16 h-16 rounded-2xl bg-[#E87517]/10 text-[#E87517] flex items-center justify-center mx-auto mb-4 border border-[#E87517]/20">
            <Bookmark className="w-8 h-8" />
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[#17211B]">
            कोणतीही योजना जतन केलेली नाही
          </h2>
          <p className="text-xs sm:text-sm text-[#66736B] mt-2 leading-relaxed">
            योजना कार्डवरील <Bookmark className="w-3.5 h-3.5 inline mx-0.5 text-[#E87517]" /> चिन्ह दाबून तुम्ही तुमच्या आवडीच्या योजना येथे जतन करू शकता.
          </p>
          <button
            onClick={onBackHome}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E87517] hover:bg-[#D45B0B] text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer"
          >
            <span>सर्व सरकारी योजना शोधा</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {bookmarkedSchemes.map((scheme) => (
            <SchemeCard
              key={scheme.id}
              scheme={scheme}
              onSelect={onSelectScheme}
              isBookmarked={true}
              onToggleBookmark={onToggleBookmark}
            />
          ))}
        </div>
      )}
    </div>
  );
};
