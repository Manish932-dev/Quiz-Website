import { Cpu, Globe, SlidersHorizontal, Sparkles, Terminal } from 'lucide-react';
import type { CategoryId } from '../types/quiz';

interface CategoryIconProps {
  category: CategoryId;
  className?: string;
}

export function CategoryIcon({ category, className = 'w-5 h-5' }: CategoryIconProps) {
  switch (category) {
    case 'web-dev':
      return <Globe className={className} />;
    case 'c-programming':
      return <Terminal className={className} />;
    case 'computer-science':
      return <Cpu className={className} />;
    case 'general-knowledge':
      return <Sparkles className={className} />;
    case 'custom':
      return <SlidersHorizontal className={className} />;
  }
}
