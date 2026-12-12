import React from 'react';
import {
  Tractor,
  HeartHandshake,
  GraduationCap,
  Briefcase,
  Accessibility,
  Users,
  Home,
  Layers,
  ArrowRight
} from 'lucide-react';
import { Category } from '../types';
import { CATEGORIES } from '../data/categories';
import { getSchemesByCategory } from '../data/schemes';

interface CategoryGridProps {
  onSelectCategory: (categoryId: string) => void;
}

const getCategoryIcon = (iconName: string) => {
  const iconProps = { className: 'w-6 h-6 sm:w-7 sm:h-7' };
  switch (iconName) {
    case 'Tractor':
      return <Tractor {...iconProps} className="w-6 h-6 sm:w-7 sm:h-7 text-[#E87517]" />;
    case 'HeartHandshake':
      return <HeartHandshake {...iconProps} className="w-6 h-6 sm:w-7 sm:h-7 text-[#D45B0B]" />;
    case 'GraduationCap':
      return <GraduationCap {...iconProps} className="w-6 h-6 sm:w-7 sm:h-7 text-[#E87517]" />;
    case 'Briefcase':
      return <Briefcase {...iconProps} className="w-6 h-6 sm:w-7 sm:h-7 text-[#D45B0B]" />;
    case 'Accessibility':
      return <Accessibility {...iconProps} className="w-6 h-6 sm:w-7 sm:h-7 text-[#E87517]" />;
    case 'Users':
      return <Users {...iconProps} className="w-6 h-6 sm:w-7 sm:h-7 text-[#D45B0B]" />;
    case 'Home':
      return <Home {...iconProps} className="w-6 h-6 sm:w-7 sm:h-7 text-[#E87517]" />;
    case 'Layers':
    default:
      return <Layers {...iconProps} className="w-6 h-6 sm:w-7 sm:h-7 text-[#E87517]" />;
  }
};

const getCategoryIconBg = (accentColor: string) => {
  switch (accentColor) {
    case 'amber':
    case 'orange':
      return 'bg-[#E87517]/15 border-[#E87517]/30 text-[#E87517]';
    case 'rose':
    case 'teal':
    case 'emerald':
    case 'blue':
    case 'purple':
    case 'indigo':
    default:
      return 'bg-[#E87517]/10 border-[#E87517]/25 text-[#E87517]';
  }
};

export const CategoryGrid: React.FC<CategoryGridProps> = ({ onSelectCategory }) => {
  return (
    <section className="w-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#17211B] tracking-tight">
            योजनांच्या मुख्य वर्गवाऱ्या
          </h2>
          <p className="text-xs sm:text-sm text-[#66736B] mt-0.5 font-medium">
            तुमच्या आवश्यकतेनुसार योजना निवडा व घरबसल्या अर्ज करण्याची सोपी पद्धत पाहा
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {CATEGORIES.map((cat: Category) => {
          const schemeCount = getSchemesByCategory(cat.id).length;
          const iconBg = getCategoryIconBg(cat.accentColor);

          return (
            <button
              key={cat.id}
              id={`category-card-${cat.id}`}
              onClick={() => onSelectCategory(cat.id)}
              className="bg-[#FFFFFF] rounded-2xl border border-[#E2E7E1] shadow-[0_2px_4px_rgba(0,0,0,0.02)] p-4 sm:p-5 text-left transition-all duration-200 flex flex-col justify-between group hover:-translate-y-0.5 hover:shadow-[0_8px_16px_rgba(232,117,23,0.1)] hover:border-[#E87517]/50 cursor-pointer min-h-[160px]"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className={`p-2.5 sm:p-3 rounded-xl border group-hover:scale-105 transition-transform duration-200 ${iconBg}`}>
                    {getCategoryIcon(cat.icon)}
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#E87517]/10 text-[#C25400] border border-[#E87517]/25">
                    {schemeCount} योजना
                  </span>
                </div>

                <h3 className="font-bold text-base sm:text-lg text-[#17211B] leading-snug group-hover:text-[#E87517] transition-colors">
                  {cat.name}
                </h3>
                <p className="text-[11px] sm:text-xs text-[#66736B] font-medium mt-0.5">
                  {cat.englishName}
                </p>

                <p className="text-xs text-[#66736B] line-clamp-2 mt-2 leading-relaxed">
                  {cat.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#E2E7E1] flex items-center justify-between text-xs font-semibold text-[#E87517] group-hover:text-[#D45B0B]">
                <span>योजनांची यादी</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
