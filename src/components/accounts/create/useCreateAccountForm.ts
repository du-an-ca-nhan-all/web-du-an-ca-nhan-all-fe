import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { useCopyFeedback } from '../../../hooks/useCopyFeedback';
import { useEscapeKey } from '../../../hooks/useEscapeKey';
import { ApiClientError, registerAccount } from '../../../services/accountApi';
import type { AccountResponse } from '../../../types/api';
import { generateStrongPassword } from '../../../utils/format';

interface UseCreateAccountFormParams {
  open: boolean;
  onClose: () => void;
  onCreated: (account: AccountResponse) => void;
}

const PASSWORD_COPY_KEY = 'create-account-password';

export function useCreateAccountForm({
  open,
  onClose,
  onCreated,
}: UseCreateAccountFormParams) {
  const { serverConfig } = useAuth();
  const { notify } = useToast();
  const { copiedKey, copyText } = useCopyFeedback(1800);
  const mountedRef = useRef(true);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [serviceCode, setServiceCode] = useState('');
  const [showPassword, setShowPassword] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEscapeKey(open, onClose);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (open) {
      setError(null);
    }
  }, [open]);

  const resetForm = useCallback(() => {
    setUsername('');
    setPassword('');
    setFullName('');
    setEmail('');
    setServiceCode('');
    setError(null);
  }, []);

  const handleGeneratePassword = useCallback(() => {
    setPassword(generateStrongPassword(14));
    setShowPassword(true);
  }, []);

  const handleCopyPassword = useCallback(() => {
    if (!password) return;
    void copyText(password, PASSWORD_COPY_KEY);
  }, [copyText, password]);

  const toggleShowPassword = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  const handleSubmit = useCallback(
    async (event: FormEvent) => {
      event.preventDefault();
      setError(null);

      const trimmedUsername = username.trim();
      if (trimmedUsername.length < 4 || trimmedUsername.length > 50) {
        setError('Tên đăng nhập phải có độ dài từ 4 đến 50 ký tự.');
        return;
      }

      if (password.length < 6 || password.length > 100) {
        setError('Mật khẩu phải có ít nhất 6 ký tự (tối đa 100 ký tự).');
        return;
      }

      const trimmedEmail = email.trim();
      if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        setError('Định dạng email không hợp lệ.');
        return;
      }

      setSubmitting(true);
      try {
        const response = await registerAccount(serverConfig, {
          username: trimmedUsername,
          password,
          email: trimmedEmail || undefined,
          fullName: fullName.trim() || undefined,
          serviceCode: serviceCode.trim() || undefined,
        });

        if (!mountedRef.current) return;
        notify({
          tone: 'success',
          title: 'Đã tạo tài khoản mới',
          description: `Tài khoản ${response.account.username} đã sẵn sàng trong hệ thống.`,
        });
        resetForm();
        onCreated(response.account);
        onClose();
      } catch (err) {
        if (!mountedRef.current) return;
        setError(
          err instanceof ApiClientError
            ? err.message
            : 'Không thể tạo tài khoản mới. Vui lòng thử lại.'
        );
      } finally {
        if (mountedRef.current) setSubmitting(false);
      }
    },
    [email, fullName, notify, onClose, onCreated, password, resetForm, serverConfig, serviceCode, username]
  );

  return {
    username,
    password,
    fullName,
    email,
    serviceCode,
    showPassword,
    copiedPassword: copiedKey === PASSWORD_COPY_KEY,
    submitting,
    error,
    setUsername,
    setPassword,
    setFullName,
    setEmail,
    setServiceCode,
    toggleShowPassword,
    handleGeneratePassword,
    handleCopyPassword,
    handleSubmit,
  };
}
