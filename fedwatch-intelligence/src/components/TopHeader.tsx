import { Menu } from 'lucide-react';

export type ActiveTab =
  | 'overview'
  | 'calendar'
  | 'calculator'
  | 'fed'
  | 'tracker'
  | 'alerts'
  | 'blogger';

interface TopHeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onToggleMobileNav: () => void;
}

const TOP_LINKS: Array<{ id: ActiveTab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'calculator', label: 'Surprise' },
  { id: 'fed', label: 'Fed Monitor' },
  { id: 'tracker', label: 'Tracker' },
];

export function TopHeader({
  activeTab,
  onSelectTab,
  onToggleMobileNav,
}: TopHeaderProps) {
  return (
    <header className="sticky top-0 z-40 h-15 border-b border-slate-800/80 bg-[#0d1422]/95 backdrop-blur-sm px-3 sm:px-4 lg:px-6 flex items-center justify-between gap-3 md:gap-8">
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileNav}
          aria-label="Toggle navigation sidebar"
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-slate-800 bg-slate-900 text-slate-200 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-blue-500 shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>
        <a
          href="#overview"
          onClick={(e) => {
            e.preventDefault();
            onSelectTab('overview');
          }}
          className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0 hover:text-white"
        >
          FedWatch Intelligence
        </a>
      </div>

      <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
        {TOP_LINKS.map((link) => {
          const isActive = activeTab === link.id;
          return (
            <button
              key={link.id}
              type="button"
              onClick={() => onSelectTab(link.id)}
              className={`py-2 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                isActive
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              {link.label}
            </button>
          );
        })}
      </nav>

      <div className="shrink-0">
        <button
          type="button"
          onClick={() => onSelectTab('blogger')}
          className="px-3 sm:px-4 py-2 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-400"
        >
          <span className="sm:hidden">Export XML</span>
          <span className="hidden sm:inline">Export Blogger XML</span>
        </button>
      </div>
    </header>
  );
}
