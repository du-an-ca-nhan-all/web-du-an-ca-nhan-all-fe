import { Dices } from 'lucide-react';
import type { GitHubOrganizationResponse } from '../../../api';
import { generateRandomRepoName } from '../../../utils/format';
import { MAX_BATCH_FORK_COUNT, QUICK_COUNTS } from './types';

interface ForkRepoFormFieldsProps {
  organizations: GitHubOrganizationResponse[];
  useCustomOrg: boolean;
  onToggleCustomOrg: () => void;
  selectedOrg: string;
  onSelectOrg: (value: string) => void;
  customOrg: string;
  onChangeCustomOrg: (value: string) => void;
  forkCountInput: string;
  parsedForkCount: number;
  onChangeForkCount: (value: string) => void;
  onNormalizeForkCount: () => void;
  repoName: string;
  onChangeRepoName: (value: string) => void;
  domain: string;
  onChangeDomain: (value: string) => void;
  submitting: boolean;
}

export function ForkRepoFormFields({
  organizations,
  useCustomOrg,
  onToggleCustomOrg,
  selectedOrg,
  onSelectOrg,
  customOrg,
  onChangeCustomOrg,
  forkCountInput,
  parsedForkCount,
  onChangeForkCount,
  onNormalizeForkCount,
  repoName,
  onChangeRepoName,
  domain,
  onChangeDomain,
  submitting,
}: ForkRepoFormFieldsProps) {
  return (
    <>
      {/* 1. Organization */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="fork-org"
            className="text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Organization đích <span className="text-red-500">*</span>
          </label>
          {organizations.length > 0 && (
            <button
              type="button"
              disabled={submitting}
              onClick={onToggleCustomOrg}
              className="cursor-pointer text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 disabled:opacity-50 transition-colors"
            >
              {useCustomOrg ? 'Chọn từ danh sách' : 'Nhập tay'}
            </button>
          )}
        </div>

        {useCustomOrg || organizations.length === 0 ? (
          <input
            id="fork-org"
            type="text"
            required
            disabled={submitting}
            value={customOrg}
            onChange={(e) => onChangeCustomOrg(e.target.value)}
            placeholder="Nhập tên organization (ví dụ: my-org)"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 disabled:opacity-60"
          />
        ) : (
          <select
            id="fork-org"
            disabled={submitting}
            value={selectedOrg}
            onChange={(e) => onSelectOrg(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 disabled:opacity-60"
          >
            {organizations.map((orgItem) => (
              <option key={orgItem.org} value={orgItem.org || ''}>
                {orgItem.org}
                {orgItem.name && orgItem.name !== orgItem.org ? ` — ${orgItem.name}` : ''}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* 2. Quantity selector (Quick pills + custom number) */}
      <div className="space-y-1.5">
        <label
          htmlFor="fork-batch-count"
          className="block text-xs font-medium text-slate-700 dark:text-slate-300"
        >
          Số lượng repository cần tạo
        </label>
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 p-1">
            {QUICK_COUNTS.map((preset) => {
              const active = parsedForkCount === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  disabled={submitting}
                  onClick={() => onChangeForkCount(String(preset))}
                  className={`cursor-pointer rounded-md px-3 py-1.5 font-mono text-xs font-semibold tabular-nums transition-colors disabled:opacity-50 ${
                    active
                      ? 'bg-white dark:bg-[#0F172A] text-blue-600 dark:text-blue-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {preset}
                </button>
              );
            })}
          </div>
          <div className="relative flex-1">
            <input
              id="fork-batch-count"
              type="number"
              min={1}
              max={MAX_BATCH_FORK_COUNT}
              step={1}
              disabled={submitting}
              value={forkCountInput}
              onChange={(e) => onChangeForkCount(e.target.value)}
              onBlur={onNormalizeForkCount}
              aria-label={`Số lượng tùy chỉnh (1-${MAX_BATCH_FORK_COUNT})`}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 disabled:opacity-60"
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-slate-400">
              tối đa {MAX_BATCH_FORK_COUNT}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Repository Name */}
      <div className="space-y-1.5">
        <label
          htmlFor="fork-repo-name"
          className="block text-xs font-medium text-slate-700 dark:text-slate-300"
        >
          Tên Repository{' '}
          <span className="font-normal text-slate-400">(không bắt buộc)</span>
        </label>
        <div className="relative">
          <input
            id="fork-repo-name"
            type="text"
            disabled={submitting}
            value={repoName}
            onChange={(e) => onChangeRepoName(e.target.value)}
            placeholder="Để trống để tự sinh tên (yyMMdd + random)"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] pl-3 pr-24 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 disabled:opacity-60"
          />
          <button
            type="button"
            disabled={submitting}
            onClick={() => onChangeRepoName(generateRandomRepoName(16))}
            className="cursor-pointer absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 transition-colors"
          >
            <Dices className="h-3 w-3" />
            Random
          </button>
        </div>
        {parsedForkCount > 1 && (
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {repoName.trim()
              ? `Sẽ tự động gắn hậu tố: ${repoName.trim()}-1 … ${repoName.trim()}-${parsedForkCount}`
              : `Mỗi repo trong ${parsedForkCount} repo sẽ được sinh tên ngẫu nhiên riêng biệt.`}
          </p>
        )}
      </div>

      {/* 4. Optional custom domain (only when creating 1 repo) */}
      {parsedForkCount === 1 && (
        <div className="space-y-1.5">
          <label
            htmlFor="fork-domain"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Domain tùy chỉnh{' '}
            <span className="font-normal text-slate-400">(không bắt buộc)</span>
          </label>
          <input
            id="fork-domain"
            type="text"
            disabled={submitting}
            value={domain}
            onChange={(e) => onChangeDomain(e.target.value)}
            placeholder="Để trống nếu muốn gắn domain sau bằng Default Config"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 disabled:opacity-60"
          />
        </div>
      )}
    </>
  );
}
