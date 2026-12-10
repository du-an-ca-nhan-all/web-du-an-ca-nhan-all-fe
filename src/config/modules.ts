import type { LucideIcon } from 'lucide-react';
import { Database, Film, GitFork, ShieldCheck, SlidersHorizontal, Users } from 'lucide-react';

export type AdminModuleId =
  | 'accounts'
  | 'roles'
  | 'github-upload'
  | 'postgres-backup'
  | 'videos-manage'
  | 'connection-settings';

export type ModuleGroupId = 'core' | 'ecosystem';

export interface AdminModuleDefinition {
  id: AdminModuleId;
  path: string;
  group: ModuleGroupId;
  label: string;
  breadcrumb: string;
  description: string;
  icon: LucideIcon;
  status: 'active' | 'planned';
  serviceCodeHint?: string;
}

export const DEFAULT_MODULE_ID: AdminModuleId = 'accounts';

export const MODULE_GROUPS: Record<ModuleGroupId, { title: string }> = {
  core: {
    title: 'Quản trị tài khoản',
  },
  ecosystem: {
    title: 'Hệ sinh thái & Hệ thống',
  },
};

/**
 * Central module registry.
 * To add future services (e.g. Videos Manage, Analytics, Billing), append a new module definition
 * and wire its view component inside the shell router.
 */
export const ADMIN_MODULES: AdminModuleDefinition[] = [
  {
    id: 'accounts',
    path: '/accounts',
    group: 'core',
    label: 'Tài khoản người dùng',
    breadcrumb: 'Quản trị tài khoản / Danh sách người dùng',
    description: 'Quản lý toàn bộ tài khoản trung tâm, trạng thái hoạt động và gán vai trò theo từng dịch vụ.',
    icon: Users,
    status: 'active',
  },
  {
    id: 'roles',
    path: '/roles',
    group: 'core',
    label: 'Danh mục Role',
    breadcrumb: 'Quản trị tài khoản / Danh mục Role theo Service',
    description: 'Tra cứu quyền toàn cục SUPER_ADMIN và danh sách vai trò hợp lệ theo từng mã dịch vụ.',
    icon: ShieldCheck,
    status: 'active',
  },
  {
    id: 'github-upload',
    path: '/github-upload',
    group: 'ecosystem',
    label: 'GitHub Upload',
    breadcrumb: 'Hệ sinh thái / GitHub Upload',
    description:
      'Quản lý kho lưu trữ GitHub, thành viên Organization, tải tệp lên CDN, tên miền gốc và token truy cập.',
    icon: GitFork,
    status: 'active',
  },
  {
    id: 'postgres-backup',
    path: '/postgres-backup',
    group: 'ecosystem',
    label: 'Sao lưu PostgreSQL',
    breadcrumb: 'Hệ sinh thái / Sao lưu & Phục hồi PostgreSQL',
    description:
      'Xem manifest bản sao lưu chia nhỏ theo chunk trên GitHub, kích hoạt sao lưu mới và phục hồi cơ sở dữ liệu.',
    icon: Database,
    status: 'active',
  },
  {
    id: 'videos-manage',
    path: '/videos-manage',
    group: 'ecosystem',
    label: 'Videos & Viet69',
    breadcrumb: 'Hệ sinh thái / Videos Manage & Viet69',
    description:
      'Quản lý kho video, URL stream theo loại, danh mục category, duyệt & tải video Viet69 và theo dõi pipeline import tự động.',
    icon: Film,
    status: 'active',
    serviceCodeHint: 'VIDEOS_MANAGE',
  },
  {
    id: 'connection-settings',
    path: '/connection-settings',
    group: 'ecosystem',
    label: 'Kết nối & Phiên',
    breadcrumb: 'Hệ sinh thái / Kết nối & Phiên Super Admin',
    description: 'Kiểm tra máy chủ API đang kết nối, chế độ proxy CORS và thông tin phiên JWT hiện tại.',
    icon: SlidersHorizontal,
    status: 'active',
  },
];
