import type { HttpResponse } from './generated/http-client';

export class ApiClientError extends Error {
  status: number;
  code: string;
  detail?: string;

  constructor(message: string, status: number, code = 'API_ERROR', detail?: string) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.detail = detail;
  }

  get isAuthFailure(): boolean {
    return this.status === 401 || this.status === 403;
  }
}

export function extractErrorMessage(body: unknown, status: number): { message: string; detail?: string } {
  if (body && typeof body === 'object') {
    const record = body as Record<string, unknown>;
    const detail = typeof record.detail === 'string' ? record.detail : undefined;

    if (typeof record.message === 'string' && record.message.trim()) {
      return { message: record.message, detail };
    }
    if (typeof record.error === 'string' && record.error.trim()) {
      return { message: record.error, detail };
    }
    if (Array.isArray(record.errors) && record.errors.length > 0) {
      const first = record.errors[0];
      if (typeof first === 'string') return { message: first, detail };
      if (first && typeof first === 'object' && 'defaultMessage' in first) {
        return { message: String((first as { defaultMessage: unknown }).defaultMessage), detail };
      }
    }
    if (record.errors && typeof record.errors === 'object') {
      const entries = Object.entries(record.errors as Record<string, unknown>);
      if (entries.length > 0) {
        const [field, msg] = entries[0];
        return { message: `${field}: ${String(msg)}`, detail };
      }
    }
  }

  if (typeof body === 'string' && body.trim()) {
    return { message: body.trim().slice(0, 220) };
  }

  if (status === 401) {
    return { message: 'Thông tin xác thực không hợp lệ hoặc phiên đăng nhập đã hết hạn.' };
  }
  if (status === 403) {
    return { message: 'Bạn không có quyền Super Admin để thực hiện thao tác này.' };
  }
  if (status === 404) {
    return { message: 'Không tìm thấy tài nguyên hoặc tài khoản yêu cầu.' };
  }
  if (status >= 500) {
    return { message: `Máy chủ API gặp lỗi nội bộ (HTTP ${status}).` };
  }

  return { message: `Yêu cầu thất bại với mã trạng thái HTTP ${status}.` };
}

export function isHttpResponse(err: unknown): err is HttpResponse<unknown, unknown> {
  return (
    typeof err === 'object' &&
    err !== null &&
    'status' in err &&
    'ok' in err &&
    typeof (err as Response).text === 'function'
  );
}

export async function normalizeApiError(err: unknown, useProxy: boolean): Promise<ApiClientError> {
  if (err instanceof ApiClientError) {
    return err;
  }

  if (isHttpResponse(err)) {
    let body: unknown = err.error;
    if (body instanceof SyntaxError || body === null || body === undefined) {
      try {
        const text = !err.bodyUsed ? await err.text() : '';
        if (text) {
          try {
            body = JSON.parse(text);
          } catch {
            body = text;
          }
        }
      } catch (readErr: unknown) {
        console.warn('[ApiClient] Failed to read fallback error response body:', readErr);
      }
    }

    const { message, detail } = extractErrorMessage(body, err.status);
    const code =
      err.status === 401
        ? 'UNAUTHORIZED'
        : err.status === 403
          ? 'FORBIDDEN'
          : 'HTTP_ERROR';
    return new ApiClientError(message, err.status, code, detail);
  }

  const detail = err instanceof Error ? err.message : undefined;
  const hint = useProxy
    ? 'Không thể kết nối qua máy chủ trung gian.'
    : 'Không thể kết nối trực tiếp tới máy chủ API (kiểm tra CORS hoặc đảm bảo backend đang chạy).';
  return new ApiClientError(hint, 0, 'NETWORK_ERROR', detail);
}
