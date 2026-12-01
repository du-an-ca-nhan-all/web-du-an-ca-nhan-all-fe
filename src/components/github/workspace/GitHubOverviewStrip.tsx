import { Building2, GitFork, Globe, KeyRound } from 'lucide-react';
import type { GitHubDomainFilter, GitHubSubTab } from '../../../utils/router';

interface GitHubOverviewStripProps {
  activeTab: GitHubSubTab;
  domainFilter: GitHubDomainFilter;
  reposCount: number;
  noDomainCount: number;
  organizationsCount: number;
  orgsWithAdminCount: number;
  rootDomainsCount: number;
  activeTokenCount: number;
  problemTokenCount: number;
  tokensCount: number;
  onSelectRepositories: () => void;
  onSelectTab: (tab: GitHubSubTab) => void;
}

const ACTIVE_CARD_CLASS =
  'border-blue-300 dark:border-blue-800 bg-blue-50/40 dark:bg-blue-950/20';
const IDLE_CARD_CLASS =
  'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] hover:border-slate-300 dark:hover:border-slate-700';

export function GitHubOverviewStrip({
  activeTab,
  domainFilter,
  reposCount,
  noDomainCount,
  organizationsCount,
  orgsWithAdminCount,
  rootDomainsCount,
  activeTokenCount,
  problemTokenCount,
  tokensCount,
  onSelectRepositories,
  onSelectTab,
}: GitHubOverviewStripProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <button
        type="button"
        onClick={onSelectRepositories}
        className={`cursor-pointer text-left rounded-xl border p-3.5 transition-all duration-150 ${
          activeTab === 'repositories' && domainFilter !== 'no_domain'
            ? ACTIVE_CARD_CLASS
            : IDLE_CARD_CLASS
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Repositories
          </span>
          <GitFork className="h-3.5 w-3.5 text-slate-400" />
        </div>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {reposCount}
          </span>
          {noDomainCount > 0 && (
            <span className="text-[11px] font-medium text-amber-600 dark:text-amber-400">
              {noDomainCount} chưa domain
            </span>
          )}
        </div>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('organizations')}
        className={`cursor-pointer text-left rounded-xl border p-3.5 transition-all duration-150 ${
          activeTab === 'organizations' ? ACTIVE_CARD_CLASS : IDLE_CARD_CLASS
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Organizations
          </span>
          <Building2 className="h-3.5 w-3.5 text-slate-400" />
        </div>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {organizationsCount}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {orgsWithAdminCount}/{organizationsCount} có admin
          </span>
        </div>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('root-domains')}
        className={`cursor-pointer text-left rounded-xl border p-3.5 transition-all duration-150 ${
          activeTab === 'root-domains' ? ACTIVE_CARD_CLASS : IDLE_CARD_CLASS
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Tên miền gốc
          </span>
          <Globe className="h-3.5 w-3.5 text-slate-400" />
        </div>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {rootDomainsCount}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">domain CDN</span>
        </div>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('tokens')}
        className={`cursor-pointer text-left rounded-xl border p-3.5 transition-all duration-150 ${
          activeTab === 'tokens' ? ACTIVE_CARD_CLASS : IDLE_CARD_CLASS
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            GitHub Tokens
          </span>
          <KeyRound className="h-3.5 w-3.5 text-slate-400" />
        </div>
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {activeTokenCount}
            <span className="text-xs font-normal text-slate-400">/{tokensCount}</span>
          </span>
          {problemTokenCount > 0 ? (
            <span className="text-[11px] font-medium text-red-600 dark:text-red-400">
              {problemTokenCount} có vấn đề
            </span>
          ) : (
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400">
              đang bật
            </span>
          )}
        </div>
      </button>
    </div>
  );
}
