import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { AccountResponse, ServiceRolesCatalogResponse } from '../../../types/api';
import { ApiClientError, assignServiceRole, removeServiceRole } from '../../../services/accountApi';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { isAuthFailureError } from './useAccountDetail';

interface UseAccountRolesParams {
  accountId: number | undefined;
  detail: AccountResponse | null;
  catalog: ServiceRolesCatalogResponse | null;
  knownServices: string[];
  onDetailUpdated: (updated: AccountResponse) => void;
  onAuthFailure: (message: string) => void;
}

export function useAccountRoles({
  accountId,
  detail,
  catalog,
  knownServices,
  onDetailUpdated,
  onAuthFailure,
}: UseAccountRolesParams) {
  const { serverConfig, session } = useAuth();
  const { notify } = useToast();
  const mountedRef = useRef(true);

  const [useCustomService, setUseCustomService] = useState(false);
  const [selectedService, setSelectedService] = useState('');
  const [customService, setCustomService] = useState('');
  const [useCustomRole, setUseCustomRole] = useState(false);
  const [selectedRole, setSelectedRole] = useState('');
  const [customRole, setCustomRole] = useState('');
  const [assigning, setAssigning] = useState(false);
  const [assignError, setAssignError] = useState<string | null>(null);
  const [confirmRemoveService, setConfirmRemoveService] = useState<string | null>(null);
  const [removingService, setRemovingService] = useState<string | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    setAssignError(null);
    setConfirmRemoveService(null);
  }, [accountId]);

  const serviceOptions = useMemo(() => {
    const set = new Set<string>(knownServices);
    if (catalog?.serviceRoles) {
      Object.keys(catalog.serviceRoles).forEach((s) => set.add(s));
    }
    if (detail?.serviceRoles) {
      Object.keys(detail.serviceRoles).forEach((s) => set.add(s));
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [catalog, detail, knownServices]);

  const activeServiceCode = useCustomService ? customService.trim() : selectedService;

  const roleOptionsForService = useMemo(() => {
    if (!activeServiceCode || !catalog?.serviceRoles) return [];
    return catalog.serviceRoles[activeServiceCode] ?? [];
  }, [activeServiceCode, catalog]);

  const roleEntries = useMemo(() => {
    if (!detail) return [];
    return Object.entries(detail.serviceRoles || {}).sort(([a], [b]) => a.localeCompare(b));
  }, [detail]);

  useEffect(() => {
    if (!useCustomService && !selectedService && serviceOptions.length > 0) {
      setSelectedService(serviceOptions[0]);
    }
    if (serviceOptions.length === 0) {
      setUseCustomService(true);
    }
  }, [serviceOptions, selectedService, useCustomService]);

  useEffect(() => {
    if (roleOptionsForService.length > 0) {
      setUseCustomRole(false);
      const currentAssigned = detail?.serviceRoles?.[activeServiceCode];
      setSelectedRole(
        currentAssigned && roleOptionsForService.includes(currentAssigned)
          ? currentAssigned
          : roleOptionsForService[0]
      );
    } else {
      setUseCustomRole(true);
      setSelectedRole('');
    }
  }, [activeServiceCode, roleOptionsForService, detail?.id]);

  const handleAssignSubmit = useCallback(
    async (event: FormEvent) => {
      event.preventDefault();
      if (!session || !detail) return;

      const targetService = (useCustomService ? customService : selectedService).trim();
      const targetRole = (useCustomRole ? customRole : selectedRole).trim();
      if (!targetService || !targetRole) {
        setAssignError('Vui lòng chọn hoặc nhập đầy đủ Mã dịch vụ và Vai trò.');
        return;
      }

      setAssigning(true);
      setAssignError(null);
      try {
        const updated = await assignServiceRole(serverConfig, session, detail.id, {
          serviceCode: targetService,
          role: targetRole,
        });
        if (!mountedRef.current) return;
        onDetailUpdated(updated);
        setCustomService('');
        setCustomRole('');
        notify({
          tone: 'success',
          title: 'Đã cập nhật phân quyền',
          description: `${updated.username} · ${targetService} → ${targetRole}`,
        });
      } catch (err) {
        if (!mountedRef.current) return;
        if (isAuthFailureError(err)) {
          onAuthFailure(err.message);
          return;
        }
        setAssignError(
          err instanceof ApiClientError ? err.message : 'Không thể gán vai trò cho tài khoản.'
        );
      } finally {
        if (mountedRef.current) setAssigning(false);
      }
    },
    [
      customRole,
      customService,
      detail,
      notify,
      onAuthFailure,
      onDetailUpdated,
      selectedRole,
      selectedService,
      serverConfig,
      session,
      useCustomRole,
      useCustomService,
    ]
  );

  const handleRemoveRole = useCallback(
    async (serviceCode: string) => {
      if (!session || !detail) return;
      setRemovingService(serviceCode);
      setAssignError(null);
      try {
        const updated = await removeServiceRole(serverConfig, session, detail.id, serviceCode);
        if (!mountedRef.current) return;
        onDetailUpdated(updated);
        setConfirmRemoveService(null);
        notify({
          tone: 'info',
          title: 'Đã gỡ quyền dịch vụ',
          description: `Đã xóa quyền trên ${serviceCode} của ${updated.username}.`,
        });
      } catch (err) {
        if (!mountedRef.current) return;
        if (isAuthFailureError(err)) {
          onAuthFailure(err.message);
          return;
        }
        setAssignError(
          err instanceof ApiClientError ? err.message : 'Không thể gỡ vai trò của tài khoản.'
        );
      } finally {
        if (mountedRef.current) setRemovingService(null);
      }
    },
    [detail, notify, onAuthFailure, onDetailUpdated, serverConfig, session]
  );

  const handleEditRole = useCallback(
    (serviceCode: string, role: string) => {
      const hasKnownService = serviceOptions.includes(serviceCode);
      setUseCustomService(!hasKnownService);
      if (hasKnownService) {
        setSelectedService(serviceCode);
      } else {
        setCustomService(serviceCode);
      }
      const catalogRoles = catalog?.serviceRoles?.[serviceCode] ?? [];
      if (catalogRoles.includes(role)) {
        setUseCustomRole(false);
        setSelectedRole(role);
      } else {
        setUseCustomRole(true);
        setCustomRole(role);
      }
    },
    [catalog, serviceOptions]
  );

  return {
    serviceOptions,
    roleOptionsForService,
    roleEntries,
    useCustomService,
    selectedService,
    customService,
    useCustomRole,
    selectedRole,
    customRole,
    assigning,
    assignError,
    confirmRemoveService,
    removingService,
    setUseCustomService,
    setSelectedService,
    setCustomService,
    setUseCustomRole,
    setSelectedRole,
    setCustomRole,
    setConfirmRemoveService,
    handleAssignSubmit,
    handleRemoveRole,
    handleEditRole,
  };
}
