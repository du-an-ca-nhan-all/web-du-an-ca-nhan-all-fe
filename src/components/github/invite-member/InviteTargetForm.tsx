import { KeyRound, Users } from 'lucide-react';
import type { GitHubTokenResponse } from '../../../api';
import {
  getAccountStatusMeta,
  isProblemAccountStatus,
} from '../tokens/tokenAccountStatus';
import type { TargetMode } from './types';

interface InviteTargetFormProps {
  targetMode: TargetMode;
  targetTokenId: string;
  targetUsername: string;
  candidateTargetTokens: GitHubTokenResponse[];
  submitting: boolean;
  onTargetModeChange: (mode: TargetMode) => void;
  onTargetTokenIdChange: (tokenId: string) => void;
  onTargetUsernameChange: (username: string) => void;
}

export function InviteTargetForm({
  targetMode,
  targetTokenId,
  targetUsername,
  candidateTargetTokens,
  submitting,
  onTargetModeChange,
  onTargetTokenIdChange,
  onTargetUsernameChange,
}: InviteTargetFormProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
          Tài khoản cần mời <span className="text-red-500">*</span>
        </span>
        <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 text-[11px] font-medium">
          <button
            type="button"
            disabled={submitting || candidateTargetTokens.length === 0}
            onClick={() => onTargetModeChange('token')}
            className={`cursor-pointer inline-flex items-center gap-1 rounded-md px-2 py-1 transition-colors disabled:opacity-40 ${
              targetMode === 'token'
                ? 'bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <KeyRound className="h-3 w-3" />
            Chọn từ Token
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => onTargetModeChange('username')}
            className={`cursor-pointer inline-flex items-center gap-1 rounded-md px-2 py-1 transition-colors disabled:opacity-50 ${
              targetMode === 'username'
                ? 'bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Users className="h-3 w-3" />
            Nhập Username
          </button>
        </div>
      </div>

      {targetMode === 'token' && candidateTargetTokens.length > 0 ? (
        <select
          value={targetTokenId}
          disabled={submitting}
          onChange={(e) => onTargetTokenIdChange(e.target.value)}
          aria-label="Chọn token đích cần mời"
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 disabled:opacity-60"
        >
          {candidateTargetTokens.map((t) => {
            const problemStatus = isProblemAccountStatus(t.accountStatus)
              ? getAccountStatusMeta(t.accountStatus).label
              : null;
            return (
              <option key={t.id} value={t.id || ''}>
                {t.accountUsername ? `@${t.accountUsername}` : 'Chưa đồng bộ'}
                {t.tokenPreview ? ` (${t.tokenPreview})` : ''}
                {t.isSuperToken ? ' · Super Token' : ''}
                {problemStatus ? ` · [${problemStatus}]` : ''}
              </option>
            );
          })}
        </select>
      ) : (
        <input
          type="text"
          required
          disabled={submitting}
          value={targetUsername}
          onChange={(e) => onTargetUsernameChange(e.target.value)}
          placeholder="Nhập GitHub username (ví dụ: octocat)"
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 disabled:opacity-60"
        />
      )}
    </div>
  );
}
