import { useEffect, useState } from 'react';
import type { GitHubOrganizationResponse } from '../../../api';
import { isPresetSourceRepo, parseClampedForkCount } from './forkHelpers';
import { DEFAULT_BRANCH_ONLY, DEFAULT_SOURCE_REPO, RANDOM_SOURCE_REPO } from './types';

interface UseForkFormStateParams {
  open: boolean;
  organizations: GitHubOrganizationResponse[];
  defaultOrg: string;
}

export function useForkFormState({ open, organizations, defaultOrg }: UseForkFormStateParams) {
  const [useCustomOrg, setUseCustomOrg] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState('');
  const [customOrg, setCustomOrg] = useState('');
  const [repoName, setRepoName] = useState('');
  const [domain, setDomain] = useState('');
  const [useCustomSourceRepo, setUseCustomSourceRepo] = useState(false);
  const [sourceRepo, setSourceRepo] = useState(DEFAULT_SOURCE_REPO);
  const [customSourceRepo, setCustomSourceRepo] = useState('');
  const [defaultBranchOnly, setDefaultBranchOnly] = useState(DEFAULT_BRANCH_ONLY);
  const [forkCountInput, setForkCountInput] = useState('1');
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    if (!open) return;

    if (organizations.length > 0) {
      setUseCustomOrg(false);
      const preferred =
        defaultOrg && organizations.some((o) => o.org === defaultOrg)
          ? defaultOrg
          : organizations[0]?.org || '';
      setSelectedOrg(preferred);
    } else {
      setUseCustomOrg(true);
      setCustomOrg(defaultOrg || '');
    }
  }, [open, organizations, defaultOrg]);

  const activeOrg = (useCustomOrg ? customOrg : selectedOrg).trim();
  const activeSourceRepo = useCustomSourceRepo ? customSourceRepo : sourceRepo;
  const parsedForkCount = parseClampedForkCount(forkCountInput);
  const isForkOptionsModified =
    useCustomSourceRepo ||
    sourceRepo !== DEFAULT_SOURCE_REPO ||
    defaultBranchOnly !== DEFAULT_BRANCH_ONLY;

  const handleToggleCustomSourceRepo = () => {
    setUseCustomSourceRepo((prev) => {
      if (!prev) {
        if (!customSourceRepo.trim() && sourceRepo !== RANDOM_SOURCE_REPO) {
          setCustomSourceRepo(sourceRepo);
        }
        return true;
      }

      const trimmedCustom = customSourceRepo.trim();
      if (isPresetSourceRepo(trimmedCustom)) {
        setSourceRepo(trimmedCustom);
      }
      return false;
    });
  };

  const handleResetForkDefaults = () => {
    setUseCustomSourceRepo(false);
    setSourceRepo(DEFAULT_SOURCE_REPO);
    setCustomSourceRepo('');
    setDefaultBranchOnly(DEFAULT_BRANCH_ONLY);
  };

  const clearCreatedFields = () => {
    setRepoName('');
    setDomain('');
  };

  return {
    useCustomOrg,
    setUseCustomOrg,
    selectedOrg,
    setSelectedOrg,
    customOrg,
    setCustomOrg,
    repoName,
    setRepoName,
    domain,
    setDomain,
    useCustomSourceRepo,
    handleToggleCustomSourceRepo,
    sourceRepo,
    setSourceRepo,
    customSourceRepo,
    setCustomSourceRepo,
    activeSourceRepo,
    defaultBranchOnly,
    setDefaultBranchOnly,
    forkCountInput,
    setForkCountInput,
    showAdvanced,
    setShowAdvanced,
    activeOrg,
    parsedForkCount,
    isForkOptionsModified,
    handleResetForkDefaults,
    clearCreatedFields,
  };
}
