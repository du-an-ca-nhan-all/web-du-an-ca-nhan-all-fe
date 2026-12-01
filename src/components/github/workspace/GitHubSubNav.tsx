import { Building2, GitFork, Globe, KeyRound, Upload } from 'lucide-react';
import { buildAppUrl, isModifiedLinkEvent, type GitHubSubTab } from '../../../utils/router';

interface GitHubSubNavProps {
  activeTab: GitHubSubTab;
  reposCount: number;
  organizationsCount: number;
  rootDomainsCount: number;
  tokensCount: number;
  onSelectTab: (tab: GitHubSubTab) => void;
}

export function GitHubSubNav({
  activeTab,
  reposCount,
  organizationsCount,
  rootDomainsCount,
  tokensCount,
  onSelectTab,
}: GitHubSubNavProps) {
  const tabs = [
    {
      id: 'repositories',
      label: 'Kho lưu trữ',
      icon: GitFork,
      count: reposCount,
    },
    {
      id: 'organizations',
      label: 'Organizations',
      icon: Building2,
      count: organizationsCount,
    },
    {
      id: 'upload',
      label: 'Tải tệp CDN',
      icon: Upload,
    },
    {
      id: 'root-domains',
      label: 'Tên miền gốc',
      icon: Globe,
      count: rootDomainsCount,
    },
    {
      id: 'tokens',
      label: 'Tokens',
      icon: KeyRound,
      count: tokensCount,
    },
  ] as const;

  return (
    <div className="border-b border-slate-200 dark:border-slate-800">
      <nav aria-label="Phân mục GitHub" className="-mb-px flex items-center gap-1 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          const href = buildAppUrl({ moduleId: 'github-upload', githubTab: tab.id });
          return (
            <a
              key={tab.id}
              href={href}
              aria-current={active ? 'page' : undefined}
              onClick={(e) => {
                if (isModifiedLinkEvent(e)) return;
                e.preventDefault();
                onSelectTab(tab.id);
              }}
              className={`cursor-pointer inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
              {'count' in tab && (
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                    active
                      ? 'bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </a>
          );
        })}
      </nav>
    </div>
  );
}
