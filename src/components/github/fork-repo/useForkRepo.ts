import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useBackendClient, type OrganizationEntity } from '../../../api';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { useEscapeKey } from '../../../hooks/useEscapeKey';
import {
  appendBatchProgress,
  buildBatchToastPayload,
  validateForkInput,
} from './forkHelpers';
import { runBatchFork, runSingleFork } from './forkRunner';
import type { ForkBatchState, LastCreatedRepoInfo } from './types';
import { useForkFormState } from './useForkFormState';

interface UseForkRepoParams {
  open: boolean;
  organizations: OrganizationEntity[];
  defaultOrg: string;
  onClose: () => void;
  onCreated: (info: LastCreatedRepoInfo, targetOrg: string) => void;
  onAuthFailure: (message: string) => void;
}

export function useForkRepo({
  open,
  organizations,
  defaultOrg,
  onClose,
  onCreated,
  onAuthFailure,
}: UseForkRepoParams) {
  const { serverConfig } = useAuth();
  const { v1 } = useBackendClient();
  const { notify } = useToast();

  const formState = useForkFormState({ open, organizations, defaultOrg });
  const {
    activeOrg,
    forkCountInput,
    repoName,
    domain,
    activeSourceRepo,
    defaultBranchOnly,
    clearCreatedFields,
  } = formState;

  const [submitting, setSubmitting] = useState(false);
  const [stoppingForkBatch, setStoppingForkBatch] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [singleResult, setSingleResult] = useState<LastCreatedRepoInfo | null>(null);
  const [forkBatchState, setForkBatchState] = useState<ForkBatchState | null>(null);

  const forkStopRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      forkStopRef.current = true;
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    setSubmitError(null);
    setSingleResult(null);
    setForkBatchState(null);
    setStoppingForkBatch(false);
    forkStopRef.current = false;
  }, [open, organizations, defaultOrg]);

  useEscapeKey(open && !submitting, onClose);

  const handleStopBatchFork = () => {
    forkStopRef.current = true;
    setStoppingForkBatch(true);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);
    setSingleResult(null);

    const validated = validateForkInput({
      activeOrg,
      forkCountInput,
      repoName,
      domain,
      sourceRepo: activeSourceRepo,
    });
    if (!validated.ok) {
      setSubmitError(validated.error);
      return;
    }

    const { count, trimmedInputName, generatedNameUsed, trimmedDomain, trimmedSourceRepo } =
      validated.value;

    forkStopRef.current = false;
    setStoppingForkBatch(false);
    setSubmitting(true);

    if (count === 1) {
      setForkBatchState(null);
      const outcome = await runSingleFork({
        v1,
        useProxy: serverConfig.useProxy,
        activeOrg,
        trimmedInputName,
        generatedNameUsed,
        trimmedSourceRepo,
        defaultBranchOnly,
        trimmedDomain,
      });

      if (outcome.status === 'auth-error') {
        if (mountedRef.current) setSubmitting(false);
        onAuthFailure(outcome.message);
        return;
      }
      if (!mountedRef.current) return;

      if (outcome.status === 'success') {
        setSingleResult(outcome.info);
        clearCreatedFields();
        onCreated(outcome.info, activeOrg);
        notify({
          tone: 'success',
          title: 'Đã tạo repository từ fork',
          description:
            outcome.info.result.fullRepository || `${activeOrg}/${outcome.info.submittedName}`,
        });
      } else {
        setSubmitError(outcome.message);
      }
      setSubmitting(false);
      return;
    }

    setForkBatchState({
      total: count,
      completed: 0,
      success: 0,
      failed: 0,
      stopped: false,
      items: [],
    });

    const outcome = await runBatchFork({
      v1,
      useProxy: serverConfig.useProxy,
      activeOrg,
      count,
      trimmedInputName,
      generatedNameUsed,
      trimmedSourceRepo,
      defaultBranchOnly,
      shouldStop: () => forkStopRef.current || !mountedRef.current,
      onItemComplete: (completed, item) => {
        if (mountedRef.current) {
          setForkBatchState((prev) => appendBatchProgress(prev, completed, item));
        }
      },
    });

    if (outcome.authFailureMessage !== null) {
      if (mountedRef.current) {
        setSubmitting(false);
        setStoppingForkBatch(false);
      }
      onAuthFailure(outcome.authFailureMessage);
      return;
    }
    if (!mountedRef.current) return;

    setSubmitting(false);
    setStoppingForkBatch(false);
    setForkBatchState((prev) => (prev ? { ...prev, stopped: outcome.stoppedEarly } : null));

    if (outcome.successCount > 0 && outcome.latestInfo) {
      clearCreatedFields();
      onCreated(outcome.latestInfo, activeOrg);
    }

    notify(
      buildBatchToastPayload({
        activeOrg,
        count,
        successCount: outcome.successCount,
        failedCount: outcome.failedCount,
        stoppedEarly: outcome.stoppedEarly,
      })
    );
  };

  return {
    ...formState,
    submitting,
    stoppingForkBatch,
    submitError,
    singleResult,
    forkBatchState,
    handleStopBatchFork,
    handleSubmit,
  };
}
