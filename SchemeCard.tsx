import React from 'react';
import { Bookmark, ArrowRight, ShieldCheck, Check, Sparkles } from 'lucide-react';
import { Scheme } from '../types';

interface SchemeCardProps {
  scheme: Scheme;
  onSelect: (scheme: Scheme) => void;
  isBookmarked: boolean;
  onToggleBookmark: (schemeId: string, e: React.MouseEvent) => void;
}

const SchemeCardComponent: React.FC<SchemeCardProps> = ({
  scheme,
  onSelect,
  isBookmarked,
  onToggleBookmark
}) => {
  const isStateLevel = scheme.level.includes('महाराष्ट्र');

  return (
    <div
      id={`scheme-card-${scheme.id}`}
      onClick={() => onSelect(scheme)}
      className="bg-[#FFFFFF] rounded-2xl border border-[#E2E7E1] hover:border-[#E87517]/50 p-4 sm:p-5 shadow-[0_2px_4px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_20px_rgba(232,117,23,0.08)] transition-all duration-200 cursor-pointer flex flex-col justify-between group"
    >
      <div>
        {/* Top Badges & Bookmark */}
        <div className="flex items-start justify-between gap-2 mb-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg border ${
                isStateLevel
                  ? 'bg-[#E87517]/10 text-[#C25400] border-[#E87517]/25'
                  : 'bg-[#FFF7ED] text-[#EA580C] border-[#EA580C]/25'
              }`}
            >
              {scheme.level}
            </span>

            {scheme.isPopular && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-lg bg-[#FFF7ED] text-[#C25400] border border-[#E87517]/30">
                <Sparkles className="w-3 h-3 text-[#E87517]" />
                महत्त्वाची योजना
              </span>
            )}
          </div>

          <button
            onClick={(e) => onToggleBookmark(scheme.id, e)}
            id={`bookmark-btn-${scheme.id}`}
            aria-label={isBookmarked ? 'जतन केलेले हटवा' : 'योजना जतन करा'}
            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
              isBookmarked
                ? 'bg-[#E87517] text-white border-[#E87517] shadow-xs'
                : 'bg-[#F6F7F2] text-[#66736B] border-[#E2E7E1] hover:text-[#E87517] hover:bg-[#FFFFFF]'
            }`}
            title={isBookmarked ? 'जतन केलेले हटवा' : 'योजना जतन करा'}
          >
            <Bookmark className="w-4 h-4 fill-current" />
          </button>
        </div>

        {/* Scheme Title */}
        <h3 className="font-bold text-base sm:text-lg text-[#17211B] group-hover:text-[#E87517] transition-colors leading-snug">
          {scheme.name}
        </h3>
        {scheme.englishName && (
          <p className="text-xs text-[#66736B] font-medium mt-0.5">
            {scheme.englishName}
          </p>
        )}

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mt-2.5">
          {scheme.tags.slice(0, 3).map((tag, idx) => (
            <span
              key={idx}
              className="text-[11px] font-medium bg-[#F6F7F2] text-[#66736B] border border-[#E2E7E1] px-2 py-0.5 rounded-md"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Short Description */}
        <p className="text-xs sm:text-sm text-[#66736B] mt-2.5 line-clamp-2 leading-relaxed">
          {scheme.summary}
        </p>

        {/* Key Highlights / Benefits Bullet */}
        {scheme.benefits.length > 0 && (
          <div className="mt-3 pt-2.5 border-t border-[#E2E7E1] space-y-1">
            <div className="flex items-start gap-1.5 text-xs text-[#17211B]">
              <Check className="w-3.5 h-3.5 text-[#E87517] shrink-0 mt-0.5" />
              <span className="line-clamp-1 font-medium">{scheme.benefits[0]}</span>
            </div>
            {scheme.benefits[1] && (
              <div className="flex items-start gap-1.5 text-xs text-[#66736B]">
                <Check className="w-3.5 h-3.5 text-[#E87517] shrink-0 mt-0.5" />
                <span className="line-clamp-1">{scheme.benefits[1]}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer CTA */}
      <div className="mt-4 pt-3 border-t border-[#E2E7E1] flex items-center justify-between">
        <div className="flex items-center gap-1 text-[11px] text-[#66736B] truncate max-w-[60%]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#E87517] shrink-0" />
          <span className="truncate">{scheme.officialPortalName.split('(')[0]}</span>
        </div>

        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#C25400] group-hover:text-[#E87517] group-hover:translate-x-0.5 transition-all">
          <span>अधिक माहिती</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </div>
  );
};

export const SchemeCard = React.memo(SchemeCardComponent, (prev, next) => {
  return prev.scheme.id === next.scheme.id && prev.isBookmarked === next.isBookmarked;
});
