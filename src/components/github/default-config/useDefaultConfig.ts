import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  ApiClientError,
  executeApi,
  useBackendClient,
  type GitHubRepoDefaultConfigRequest,
  type GitHubRepoDefaultConfigResponse,
  type RootDomainEntity,
} from '../../../api';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { useEscapeKey } from '../../../hooks/useEscapeKey';
import { isAuthApiError } from '../../../utils/github';
import type { DefaultConfigTarget } from './types';

interface UseDefaultConfigParams {
  target: DefaultConfigTarget | null;
  rootDomains: RootDomainEntity[];
  onClose: () => void;
  onConfigured: (result: GitHubRepoDefaultConfigResponse) => void;
  onAuthFailure: (message: string) => void;
}

function normalizeRootDomain(raw: string): string {
  return raw.trim().replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
}

export function useDefaultConfig({
  target,
  rootDomains,
  onClose,
  onConfigured,
  onAuthFailure,
}: UseDefaultConfigParams) {
  const { serverConfig } = useAuth();
  const { v1 } = useBackendClient();
  const { notify } = useToast();

  const [useCustomRootDomain, setUseCustomRootDomain] = useState(false);
  const [selectedRootDomainId, setSelectedRootDomainId] = useState<string>('');
  const [customRootDomain, setCustomRootDomain] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GitHubRepoDefaultConfigResponse | null>(null);

  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!target) return;
    setError(null);
    setResult(null);
    setCustomRootDomain('');

    if (rootDomains.length > 0) {
      setUseCustomRootDomain(false);
      setSelectedRootDomainId(String(rootDomains[0].id ?? ''));
    } else {
      setUseCustomRootDomain(true);
      setSelectedRootDomainId('');
    }
  }, [target, rootDomains]);

  useEscapeKey(Boolean(target), onClose);

  const selectedEntity = rootDomains.find((d) => String(d.id) === selectedRootDomainId);
  const previewRootDomain = normalizeRootDomain(
    useCustomRootDomain ? customRootDomain : selectedEntity?.domain || ''
  );
  const previewCname =
    target && previewRootDomain ? `${target.repoName}.${previewRootDomain}` : null;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!target) return;
    setError(null);

    const payload: GitHubRepoDefaultConfigRequest = {};
    if (useCustomRootDomain || rootDomains.length === 0) {
      const clean = normalizeRootDomain(customRootDomain);
      if (!clean) {
        setError('Vui lòng nhập hoặc chọn một root domain.');
        return;
      }
      payload.rootDomain = clean;
    } else if (selectedEntity?.id !== undefined) {
      payload.rootDomainId = selectedEntity.id;
      if (selectedEntity.domain) {
        payload.rootDomain = selectedEntity.domain;
      }
    } else {
      setError('Vui lòng chọn một root domain hợp lệ.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await executeApi(
        v1.configureDefaultRepo(
          {
            org: encodeURIComponent(target.org),
            repo: encodeURIComponent(target.repoName),
          },
          payload
        ),
        serverConfig.useProxy
      );
      if (!mountedRef.current) return;
      setResult(response);
      notify({
        tone: 'success',
        title: 'Đã áp dụng Default Config',
        description: response.domainUrl || response.cname || `${target.org}/${target.repoName}`,
      });
      onConfigured(response);
    } catch (err) {
      if (isAuthApiError(err)) {
        onAuthFailure(err.message);
        return;
      }
      if (mountedRef.current) {
        setError(
          err instanceof ApiClientError
            ? err.message
            : 'Không thể chạy cấu hình mặc định cho repository này.'
        );
      }
    } finally {
      if (mountedRef.current) setSubmitting(false);
    }
  };

  return {
    useCustomRootDomain,
    setUseCustomRootDomain,
    selectedRootDomainId,
    setSelectedRootDomainId,
    customRootDomain,
    setCustomRootDomain,
    submitting,
    error,
    result,
    previewCname,
    handleSubmit,
  };
}
