import React from 'react';
import { Search, X, Sparkles, SlidersHorizontal } from 'lucide-react';
import { CATEGORIES } from '../data/categories';

interface SearchBarProps {
  query: string;
  onQueryChange: (query: string) => void;
  selectedCategory: string | null;
  onSelectCategory: (categoryId: string | null) => void;
  totalResultsCount: number;
}

const POPULAR_QUICK_TAGS = [
  'लाडकी बहीण',
  'नमो शेतकरी',
  'मुद्रा कर्ज',
  'मुख्यमंत्री वयोश्री',
  'घरकुल',
  'महाडीबीटी शिष्यवृत्ती',
  'सौर कृषी पंप',
  'विश्वकर्मा',
  'मोफत एसटी प्रवास'
];

export const SearchBar: React.FC<SearchBarProps> = ({
  query,
  onQueryChange,
  selectedCategory,
  onSelectCategory,
  totalResultsCount
}) => {
  return (
    <div className="w-full">
      {/* Search Input Box */}
      <div className="relative w-full">
        <div className="absolute inset-y-0 left-0 pl-3.5 sm:pl-4 flex items-center pointer-events-none text-[#66736B]">
          <Search className="w-5 h-5 text-[#E87517]" />
        </div>
        <input
          type="text"
          id="global-yojana-search-input"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="योजनेचे नाव, विभाग, लाभ किंवा शब्द शोधा (उदा. लाडकी बहीण, शेतकरी कर्ज, घरकुल)..."
          className="w-full pl-11 sm:pl-12 pr-10 py-3 sm:py-3.5 bg-[#FFFFFF] border border-[#E2E7E1] rounded-2xl text-[#17211B] placeholder-[#66736B] text-sm sm:text-base focus:outline-none focus:border-[#E87517] focus:ring-3 focus:ring-[#E87517]/20 shadow-[0_2px_4px_rgba(0,0,0,0.02)] transition duration-150"
        />
        {query && (
          <button
            onClick={() => onQueryChange('')}
            id="clear-search-btn"
            className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#66736B] hover:text-[#17211B] cursor-pointer"
            title="शोध हटवा"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        )}
      </div>

      {/* Quick Category Filter Pills */}
      <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none no-scrollbar">
        <button
          onClick={() => onSelectCategory(null)}
          id="filter-all-categories"
          className={`shrink-0 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            selectedCategory === null
              ? 'bg-[#E87517] text-white shadow-xs'
              : 'bg-[#F6F7F2] text-[#17211B] border border-[#E2E7E1] hover:bg-[#FFFFFF]'
          }`}
        >
          सर्व योजना ({totalResultsCount})
        </button>

        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              id={`filter-cat-${cat.id}`}
              onClick={() => onSelectCategory(isSelected ? null : cat.id)}
              className={`shrink-0 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors border cursor-pointer ${
                isSelected
                  ? 'bg-[#E87517] text-white border-[#E87517] shadow-xs'
                  : 'bg-[#FFFFFF] text-[#17211B] border-[#E2E7E1] hover:bg-[#F6F7F2]'
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Popular Search Suggestions */}
      {!query && (
        <div className="mt-2.5 flex items-center gap-1.5 flex-wrap text-xs text-[#66736B]">
          <span className="flex items-center gap-1 text-[#17211B] font-semibold shrink-0">
            <Sparkles className="w-3.5 h-3.5 text-[#E87517]" />
            लोकप्रिय शोध:
          </span>
          {POPULAR_QUICK_TAGS.map((tag) => (
            <button
              key={tag}
              onClick={() => onQueryChange(tag)}
              className="bg-[#F6F7F2] hover:bg-[#FFFFFF] hover:text-[#E87517] text-[#66736B] hover:border-[#E87517]/40 border border-[#E2E7E1] px-2.5 py-1 rounded-lg text-[11px] sm:text-xs transition-colors cursor-pointer font-medium"
            >
              {tag}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
