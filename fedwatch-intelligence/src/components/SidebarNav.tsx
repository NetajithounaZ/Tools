import {
  Activity,
  Bell,
  CalendarDays,
  Calculator,
  Code2,
  Landmark,
  Target,
  X,
} from 'lucide-react';
import type { ActiveTab } from './TopHeader';
import { formatTimestampForDisplay } from '../lib/economics';

interface SidebarNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  timeZone: string;
  onChangeTimeZone: (tz: string) => void;
  nowIso: string;
}

const NAV_ITEMS: Array<{
  id: ActiveTab;
  label: string;
  icon: typeof Activity;
}> = [
  { id: 'overview', label: 'Dashboard Overview', icon: Activity },
  { id: 'calendar', label: 'Economic Calendar', icon: CalendarDays },
  { id: 'calculator', label: 'Surprise & Scenarios', icon: Calculator },
  { id: 'fed', label: 'Federal Reserve Monitor', icon: Landmark },
  { id: 'tracker', label: 'Forecast Tracker', icon: Target },
  { id: 'alerts', label: 'Alerts & Notifications', icon: Bell },
  { id: 'blogger', label: 'Blogger XML & Docs', icon: Code2 },
];

export function SidebarNav({
  activeTab,
  onSelectTab,
  mobileOpen,
  onCloseMobile,
  timeZone,
  onChangeTimeZone,
  nowIso,
}: SidebarNavProps) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/70 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        aria-label="Terminal sections"
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 shrink-0 border-r border-slate-800/80 bg-[#0c1321] flex flex-col justify-between p-4 transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="space-y-6">
          <div className="flex items-start justify-between gap-2 pb-4 border-b border-slate-800/80">
            <div>
              <p className="text-xs font-medium text-slate-300">
                Institutional Economic Intelligence
              </p>
              <p className="mt-1.5 font-mono text-xs text-blue-400 tabular-nums">
                {formatTimestampForDisplay(nowIso, timeZone)}
              </p>
            </div>
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="lg:hidden p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors text-left cursor-pointer ${
                    isActive
                      ? 'bg-blue-500/15 text-blue-300 border border-blue-500/30'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-slate-800/80 space-y-3">
          <div>
            <label
              htmlFor="sidebar-tz-select"
              className="block text-xs font-medium text-slate-400 mb-1.5"
            >
              Display Timezone
            </label>
            <select
              id="sidebar-tz-select"
              value={timeZone}
              onChange={(e) => onChangeTimeZone(e.target.value)}
              className="w-full rounded-md border border-slate-700/80 bg-slate-900 px-2.5 py-2 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
            >
              <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
              <option value="America/New_York">America/New_York (ET)</option>
              <option value="UTC">UTC</option>
              <option value="Europe/London">Europe/London (GMT/BST)</option>
            </select>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Client-side terminal compatible with Blogger.com. Unverified feeds display DATA UNAVAILABLE.
          </p>
        </div>
      </aside>
    </>
  );
}
