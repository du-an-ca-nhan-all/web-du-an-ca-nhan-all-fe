import { useEffect, useState } from 'react';
import type { OrganizationEntity } from '../../../api';
import { parseClampedForkCount } from './forkHelpers';
import { DEFAULT_BRANCH_ONLY, DEFAULT_SOURCE_REPO } from './types';

interface UseForkFormStateParams {
  open: boolean;
  organizations: OrganizationEntity[];
  defaultOrg: string;
}

export function useForkFormState({ open, organizations, defaultOrg }: UseForkFormStateParams) {
  const [useCustomOrg, setUseCustomOrg] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState('');
  const [customOrg, setCustomOrg] = useState('');
  const [repoName, setRepoName] = useState('');
  const [domain, setDomain] = useState('');
  const [sourceRepo, setSourceRepo] = useState(DEFAULT_SOURCE_REPO);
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
  const parsedForkCount = parseClampedForkCount(forkCountInput);
  const isForkOptionsModified =
    sourceRepo !== DEFAULT_SOURCE_REPO || defaultBranchOnly !== DEFAULT_BRANCH_ONLY;

  const handleResetForkDefaults = () => {
    setSourceRepo(DEFAULT_SOURCE_REPO);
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
    sourceRepo,
    setSourceRepo,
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
