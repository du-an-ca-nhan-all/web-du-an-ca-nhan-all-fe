/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

import {
  AccountResponse,
  AssignRoleRequest,
  AuthResponse,
  CategoryServiceModel,
  CategoryUpsertRequest,
  CreateVideoRequest,
  GitHubAccessibleOrgResponse,
  GitHubBatchDeleteOrgsRequest,
  GitHubBatchDeleteOrgsResponse,
  GitHubBatchDeleteReposRequest,
  GitHubBatchDeleteReposResponse,
  GitHubBatchRepoExistenceCheckResponse,
  GitHubCreateForkRepoRequest,
  GitHubCreateRepoRequest,
  GitHubCreateRepoResponse,
  GitHubDeleteOrganizationResponse,
  GitHubDeleteRepositoryResponse,
  GitHubFileContentResponse,
  GitHubImportOrganizationsRequest,
  GitHubImportOrganizationsResponse,
  GitHubInviteOrgMemberRequest,
  GitHubOrgAutoJoinResponse,
  GitHubOrgExistenceCheckResponse,
  GitHubOrgInvitationActionRequest,
  GitHubOrgInvitationActionResponse,
  GitHubOrgInvitationResponse,
  GitHubOrgInviteMemberResponse,
  GitHubOrgLeaveResponse,
  GitHubOrgOwnersSyncResponse,
  GitHubOrgRemoveMemberResponse,
  GitHubOrganizationResponse,
  GitHubPullRepoDomainResponse,
  GitHubRepoCommitSummaryResponse,
  GitHubRepoDefaultConfigRequest,
  GitHubRepoDefaultConfigResponse,
  GitHubRepoDomainStatsResponse,
  GitHubRepoExistenceCheckResponse,
  GitHubRootDomainRequest,
  GitHubSquashCommitsResponse,
  GitHubTokenAccountStatusResponse,
  GitHubTokenCreateRequest,
  GitHubTokenOrgAccessCheckResponse,
  GitHubTokenRateLimitResponse,
  GitHubTokenRepoAccessCheckResponse,
  GitHubTokenResponse,
  GitHubTokenUpdateRequest,
  GitHubUploadResponse,
  LoginRequest,
  OrganizationEntity,
  PageVideoSexRemoteGitlabServiceModel,
  PageVideoUrlDecodeWithIdModel,
  PendingDomainBatchResolveRequest,
  PendingDomainDeployCheckResult,
  PendingDomainDeployResponse,
  PendingDomainUrlResolveResponse,
  PostgresBackupManifest,
  PostgresBackupResult,
  PostgresRestoreRequest,
  PostgresRestoreResult,
  RegisterRequest,
  RepositoryEntity,
  RootDomainEntity,
  ServiceRolesCatalogResponse,
  StreamingResponseBody,
  UpdateVideoImageUrlRequest,
  UpdateVideoImageUrlResponse,
  UploadFilePayload,
  VideoSexRemoteGitlabServiceModel,
  VideoUrlDecodeModel,
  VideoUrlSaveRequest,
  Viet69BackfillCooldownResponse,
  Viet69BackfillStatusResponse,
  Viet69ImportCooldownResponse,
  Viet69ImportQueueResponse,
  Viet69ImportRequest,
  Viet69ImportResponse,
  Viet69PageCrawlStatusResponse,
  Viet69PageResponse,
  Viet69SlugStatusResponse,
  Viet69VideoInfoResponse,
} from "./data-contracts";

export namespace V1 {
  /**
   * @description Decode Base62 để lấy domain_url gốc. Nếu domain_url vẫn còn trong bảng github_upload.pending_domain_deploys thì backend tải từ download_url và stream trả về cho client; nếu đã deploy xong (không còn trong bảng) thì trả về HTTP 301 chuyển hướng về domain_url.
   * @tags github-upload
   * @name AccessFile
   * @summary Truy cập file qua Base62 của domain_url
   * @request GET:/v1/files/{encodedDomainUrl}/{fileName}
   */
  export namespace AccessFile {
    export type RequestParams = {
      /**
       * Chuỗi Base62 (0-9A-Za-z) của domain_url gốc
       * @example "1nK7JPgvUEVmMDWGCI68DH1ix6RzOuZktcOZVi9fON56CoSDnMA6OyTzhTSLyTIEaUo1tXNxc6P9PRFAWBL5vfI01Xdr3nTqKHD4mH0lYB4TNQeTqOk4TU0RjKpFMzCfSYLACzw"
       */
      encodedDomainUrl: string;
      /**
       * Tên file kèm đuôi gốc (ví dụ: name.webp)
       * @example "name.webp"
       */
      fileName: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {
      Range?: string;
    };
    export type ResponseBody = StreamingResponseBody;
  }

  /**
   * @description Cho phép Super Admin gán vai trò (ADMIN, MODERATOR, VIP, USER...) cho tài khoản ở một dịch vụ xác định.
   * @tags account
   * @name AssignServiceRole
   * @summary Gán hoặc cập nhật vai trò (Role) cho tài khoản trên dịch vụ cụ thể
   * @request PUT:/v1/account/{id}/roles
   * @secure
   */
  export namespace AssignServiceRole {
    export type RequestParams = {
      /**
       * ID tài khoản
       * @format int64
       * @example 1
       */
      id: number;
    };
    export type RequestQuery = {};
    export type RequestBody = AssignRoleRequest;
    export type RequestHeaders = {};
    export type ResponseBody = AccountResponse;
  }

  /**
   * @description Hệ thống kiểm tra quyền hiện tại của token đích: nếu chưa có quyền hoặc lời mời đang chờ là member thì tìm token admin của org để gửi/cập nhật lời mời với role=admin và đồng ý luôn; nếu đang là member active thì tự động nâng cấp lên role=admin. Yêu cầu quyền SUPER_ADMIN.
   * @tags github-upload
   * @name AutoJoinOrganization
   * @summary Tự động tìm token admin của org, mời/nâng cấp user lên quyền admin và đồng ý luôn
   * @request POST:/v1/github/tokens/{id}/organizations/{org}/auto-join
   * @secure
   */
  export namespace AutoJoinOrganization {
    export type RequestParams = {
      /** ID ngẫu nhiên (UUID) của token đích cần được thêm vào organization */
      id: string;
      /** Tên (slug/login) của GitHub organization */
      org: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubOrgAutoJoinResponse;
  }

  /**
   * @description Trả về toàn bộ category đang có trong hệ thống video manage.
   * @tags X-video manage
   * @name Categorys
   * @summary Lấy danh sách category
   * @request GET:/v1/api/category
   */
  export namespace Categorys {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = CategoryServiceModel[];
  }

  /**
   * @description Trả về toàn bộ category hiện dùng trong kho video.
   * @tags X-video manage
   * @name Categorys1
   * @summary Lấy danh sách category video
   * @request GET:/v1/api/video_sex_remote_gitlab_db/categorys
   */
  export namespace Categorys1 {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = CategoryServiceModel[];
  }

  /**
   * @description Gọi GitHub API (/user và kiểm tra profile công khai /users/{username}) để xác định trạng thái account (ACTIVE, LOCKED, INVALID_TOKEN, RATE_LIMITED, FORBIDDEN, ERROR) và cập nhật cột account_status trong bảng github_upload.tokens. Yêu cầu quyền SUPER_ADMIN.
   * @tags github-upload
   * @name CheckAccountStatus
   * @summary Kiểm tra trạng thái GitHub account của token
   * @request POST:/v1/github/tokens/{id}/check-status
   * @secure
   */
  export namespace CheckAccountStatus {
    export type RequestParams = {
      /** ID ngẫu nhiên (UUID) của token cần kiểm tra trạng thái account */
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubTokenAccountStatusResponse;
  }

  /**
   * @description Kiểm tra organization còn tồn tại công khai (EXISTS), bị gắn cờ ẩn công khai (FLAGGED - 'Several of your organizations have been flagged') hay đã bị xoá (DELETED). Nếu DELETED hoặc FLAGGED sẽ tự động đánh dấu toàn bộ repository con theo trạng thái đó. (Yêu cầu SUPER_ADMIN).
   * @tags github-upload
   * @name CheckOrganizationExistence
   * @summary Kiểm tra trạng thái tồn tại / bị gắn cờ trên GitHub của một Organization
   * @request POST:/v1/github/orgs/{org}/check-existence
   * @secure
   */
  export namespace CheckOrganizationExistence {
    export type RequestParams = {
      /**
       * Tên organization cần kiểm tra
       * @example "ABaiSt3LG9ALGNJD"
       */
      org: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubOrgExistenceCheckResponse;
  }

  /**
   * @description Kiểm tra độc lập từng repository thuộc organization chỉ định và trả về báo cáo tổng hợp. (Yêu cầu SUPER_ADMIN).
   * @tags github-upload
   * @name CheckOrgRepositoriesExistence
   * @summary Kiểm tra trạng thái tồn tại trên GitHub cho toàn bộ Repository của một Organization
   * @request POST:/v1/github/orgs/{org}/repos/check-existence
   * @secure
   */
  export namespace CheckOrgRepositoriesExistence {
    export type RequestParams = {
      /**
       * Tên organization cần kiểm tra toàn bộ repository con
       * @example "ABaiSt3LG9ALGNJD"
       */
      org: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubBatchRepoExistenceCheckResponse;
  }

  /**
   * @description Kiểm tra một repository cụ thể còn tồn tại hay đã bị xoá trên GitHub bằng super token đang hoạt động. (Yêu cầu SUPER_ADMIN).
   * @tags github-upload
   * @name CheckRepositoryExistence
   * @summary Kiểm tra trạng thái tồn tại trên GitHub của một Repository
   * @request POST:/v1/github/orgs/{org}/repos/{repo}/check-existence
   * @secure
   */
  export namespace CheckRepositoryExistence {
    export type RequestParams = {
      /**
       * Tên organization
       * @example "ABaiSt3LG9ALGNJD"
       */
      org: string;
      /**
       * Tên repository
       * @example "jjjeJ4d8fsEc5M7g"
       */
      repo: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubRepoExistenceCheckResponse;
  }

  /**
   * @description Chỉ kiểm tra xem token (theo ID) có quyền truy cập vào organization chỉ định hay không (không kiểm tra toàn bộ). Yêu cầu quyền SUPER_ADMIN.
   * @tags github-upload
   * @name CheckTokenOrgAccess
   * @summary Kiểm tra quyền truy cập của token với 1 organization cụ thể
   * @request GET:/v1/github/tokens/{id}/organizations/{org}/check-access
   * @secure
   */
  export namespace CheckTokenOrgAccess {
    export type RequestParams = {
      /** ID ngẫu nhiên (UUID) của token cần kiểm tra */
      id: string;
      /** Tên (slug/login) của organization cần kiểm tra */
      org: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubTokenOrgAccessCheckResponse;
  }

  /**
   * @description Chỉ kiểm tra xem token (theo ID) có quyền truy cập và ghi (push/admin) vào repository chỉ định hay không (không kiểm tra toàn bộ). Yêu cầu quyền SUPER_ADMIN.
   * @tags github-upload
   * @name CheckTokenRepoAccess
   * @summary Kiểm tra quyền truy cập của token với 1 repository cụ thể
   * @request GET:/v1/github/tokens/{id}/organizations/{org}/repositories/{repo}/check-access
   * @secure
   */
  export namespace CheckTokenRepoAccess {
    export type RequestParams = {
      /** ID ngẫu nhiên (UUID) của token cần kiểm tra */
      id: string;
      /** Tên (slug/login) của organization chứa repository */
      org: string;
      /** Tên repository cần kiểm tra */
      repo: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubTokenRepoAccessCheckResponse;
  }

  /**
   * @description Tự động tạo nhánh cấu hình (github.upload.branch) kèm trang 404.html theo logic hiện có, tạo/cập nhật file CNAME với nội dung '{repo}.{rootDomain}', cấu hình GitHub Pages trỏ vào branch cấu hình và cập nhật domain trong database.
   * @tags github-upload
   * @name ConfigureDefaultRepo
   * @summary Cấu hình mặc định cho repository (404.html, CNAME, GitHub Pages)
   * @request POST:/v1/github/orgs/{org}/repos/{repo}/default-config
   */
  export namespace ConfigureDefaultRepo {
    export type RequestParams = {
      /**
       * Tên organization sở hữu repo
       * @example "ABaiSt3LG9ALGNJD"
       */
      org: string;
      /**
       * Tên repository cần cấu hình mặc định
       * @example "my-repo"
       */
      repo: string;
    };
    export type RequestQuery = {};
    export type RequestBody = GitHubRepoDefaultConfigRequest;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubRepoDefaultConfigResponse;
  }

  /**
   * @description Trả về tổng số bản ghi video thuộc category chỉ định.
   * @tags X-video manage
   * @name Count
   * @summary Đếm số video theo category
   * @request GET:/v1/api/category_with_video/{category}/count
   */
  export namespace Count {
    export type RequestParams = {
      category: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = Record<string, number>;
  }

  /**
   * @description Fork một repository (mặc định là 'https://github.com/apache/kafka' hoặc repository URL bất kỳ) sang Organization và đặt tên mới theo ý muốn của bạn. Thông tin được lưu vào OrganizationRepo và RepositoryRepo. (Yêu cầu đăng nhập quyền SUPER_ADMIN).
   * @tags github-upload
   * @name CreateForkRepository
   * @summary Fork repository cho Organization với tên tự đặt (Loại 2)
   * @request POST:/v1/github/orgs/{org}/repos/fork
   * @secure
   */
  export namespace CreateForkRepository {
    export type RequestParams = {
      /**
       * Tên organization nhận bản fork (khớp với OrganizationRepo)
       * @example "ABaiSt3LG9ALGNJD"
       */
      org: string;
    };
    export type RequestQuery = {};
    export type RequestBody = GitHubCreateForkRepoRequest;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubCreateRepoResponse;
  }

  /**
   * @description Endpoint hợp nhất cho phép tạo repo mới bằng cách chọn type: BLANK (repo trắng có readme/gitignore) hoặc FORK (fork từ https://github.com/apache/kafka hoặc repo khác với tên tự chọn). Tự động lưu vào OrganizationRepo và RepositoryRepo.
   * @tags github-upload
   * @name CreateRepository
   * @summary Tạo mới repository tổng hợp cho Organization (hỗ trợ BLANK hoặc FORK)
   * @request POST:/v1/github/orgs/{org}/repos
   */
  export namespace CreateRepository {
    export type RequestParams = {
      /**
       * Tên organization sở hữu (khớp với OrganizationRepo)
       * @example "ABaiSt3LG9ALGNJD"
       */
      org: string;
    };
    export type RequestQuery = {};
    export type RequestBody = GitHubCreateRepoRequest;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubCreateRepoResponse;
  }

  /**
   * @description Thêm một root domain (ví dụ: quickgg.top) vào bảng github_upload.root_domains.
   * @tags github-upload
   * @name CreateRootDomain
   * @summary Thêm mới root domain
   * @request POST:/v1/github/root-domains
   */
  export namespace CreateRootDomain {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = GitHubRootDomainRequest;
    export type RequestHeaders = {};
    export type ResponseBody = RootDomainEntity;
  }

  /**
   * @description Lưu GitHub token mới vào bảng github_upload.tokens với token và cờ isSuperToken. Tự động sinh ID ngẫu nhiên (UUID), mặc định isActive = true và tự động fetch thông tin account từ GitHub API /user. Yêu cầu quyền SUPER_ADMIN.
   * @tags github-upload
   * @name CreateToken
   * @summary Thêm mới GitHub token
   * @request POST:/v1/github/tokens
   * @secure
   */
  export namespace CreateToken {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = GitHubTokenCreateRequest;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubTokenResponse;
  }

  /**
   * @description Lưu mới thông tin video vào kho `video_sex_remote_gitlab_db` cùng metadata category.
   * @tags X-video manage
   * @name CreateVideo
   * @summary Tạo mới video
   * @request POST:/v1/api/video_sex_remote_gitlab_db
   */
  export namespace CreateVideo {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = CreateVideoRequest;
    export type RequestHeaders = {};
    export type ResponseBody = CreateVideoRequest;
  }

  /**
   * @description Xoá video theo `video_id` và `video_type`. Dùng cho tác vụ quản trị dữ liệu.
   * @tags X-video manage
   * @name Delete
   * @summary Xoá video theo id và loại
   * @request DELETE:/v1/api/video_sex_remote_gitlab_db/{video_id}/{video_type}
   */
  export namespace Delete {
    export type RequestParams = {
      videoId: string;
      videoType: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = string;
  }

  /**
   * @description Xoá hàng loạt các organization mang trạng thái DELETED và/hoặc FLAGGED trong hệ thống (mặc định DELETED; truyền targetStatuses để chọn FLAGGED/DELETED), tự động xoá tất cả repository con và pending domain deploys liên quan. (Yêu cầu SUPER_ADMIN).
   * @tags github-upload
   * @name DeleteDeletedOrganizations
   * @summary Xoá hàng loạt các Organization đã bị xoá hoặc bị gắn cờ (kèm toàn bộ Repository con)
   * @request POST:/v1/github/orgs/delete-deleted
   * @secure
   */
  export namespace DeleteDeletedOrganizations {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = GitHubBatchDeleteOrgsRequest;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubBatchDeleteOrgsResponse;
  }

  /**
   * @description Xoá hàng loạt các repository mang trạng thái DELETED và/hoặc FLAGGED trong hệ thống (mặc định DELETED; truyền targetStatuses để chọn FLAGGED/DELETED), giữ nguyên organization cha. (Yêu cầu SUPER_ADMIN).
   * @tags github-upload
   * @name DeleteDeletedRepositories
   * @summary Xoá hàng loạt các Repository đã bị xoá hoặc bị gắn cờ
   * @request POST:/v1/github/repositories/delete-deleted
   * @secure
   */
  export namespace DeleteDeletedRepositories {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = GitHubBatchDeleteReposRequest;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubBatchDeleteReposResponse;
  }

  /**
   * @description Xoá nguyên tử organization, toàn bộ repository thuộc organization đó và các bản ghi pending domain deploy liên quan trong hệ thống nội bộ (không xoá trên GitHub). (Yêu cầu SUPER_ADMIN).
   * @tags github-upload
   * @name DeleteOrganization
   * @summary Xoá một Organization cùng toàn bộ Repository con khỏi hệ thống
   * @request DELETE:/v1/github/orgs/{org}
   * @secure
   */
  export namespace DeleteOrganization {
    export type RequestParams = {
      /**
       * Tên organization cần xoá
       * @example "ABaiSt3LG9ALGNJD"
       */
      org: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubDeleteOrganizationResponse;
  }

  /**
   * @description Xoá duy nhất repository chỉ định và các bản ghi pending domain deploy liên quan trong hệ thống nội bộ, giữ nguyên organization cha và các repository khác. (Yêu cầu SUPER_ADMIN).
   * @tags github-upload
   * @name DeleteRepository
   * @summary Xoá một Repository riêng lẻ khỏi hệ thống
   * @request DELETE:/v1/github/orgs/{org}/repos/{repo}
   * @secure
   */
  export namespace DeleteRepository {
    export type RequestParams = {
      /**
       * Tên organization cha
       * @example "ABaiSt3LG9ALGNJD"
       */
      org: string;
      /**
       * Tên repository cần xoá
       * @example "jjjeJ4d8fsEc5M7g"
       */
      repo: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubDeleteRepositoryResponse;
  }

  /**
   * @description Xoá một root domain khỏi bảng github_upload.root_domains.
   * @tags github-upload
   * @name DeleteRootDomain
   * @summary Xoá root domain theo ID
   * @request DELETE:/v1/github/root-domains/{id}
   */
  export namespace DeleteRootDomain {
    export type RequestParams = {
      /**
       * ID của root domain cần xoá
       * @format int64
       * @example 1
       */
      id: number;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = unknown;
  }

  /**
   * @description Xoá một GitHub token khỏi bảng github_upload.tokens theo ID. Yêu cầu quyền SUPER_ADMIN.
   * @tags github-upload
   * @name DeleteToken
   * @summary Xoá GitHub token
   * @request DELETE:/v1/github/tokens/{id}
   * @secure
   */
  export namespace DeleteToken {
    export type RequestParams = {
      /** ID ngẫu nhiên (UUID) của token cần xoá */
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = unknown;
  }

  /**
   * @description Tải video từ Viet69 (truyền 'video', 'googleVideoUrl' hoặc 'hlsVideoUrl'). Tự động ưu tiên Google Blogger và fallback sang HLS m3u8 (tải song song segment và đóng gói MP4) hoặc Direct, hỗ trợ 'itag', 'threads' và HTTP Range.
   * @tags viet69
   * @name DownloadVideo
   * @summary Tải video trực tiếp dạng MP4 (hỗ trợ Google Blogger, HLS m3u8 và Direct)
   * @request GET:/v1/viet69/download
   */
  export namespace DownloadVideo {
    export type RequestParams = {};
    export type RequestQuery = {
      /**
       * Tên file tải về tùy chỉnh
       * @example "my-video.mp4"
       */
      filename?: string;
      /**
       * Đường dẫn Google Blogger embed trực tiếp (tùy chọn thay cho 'video')
       * @example "https://www.blogger.com/video.g?token=..."
       */
      googleVideoUrl?: string;
      /**
       * Đường dẫn HLS .m3u8 trực tiếp (tùy chọn thay cho 'video')
       * @example "https://cdn2.cd-vs.com/videos/2026/08/10/example/file.m3u8"
       */
      hlsVideoUrl?: string;
      /**
       * Mã itag chất lượng mong muốn khi tải từ Google (mặc định chọn chất lượng cao nhất)
       * @format int32
       * @example 22
       */
      itag?: number;
      /**
       * Số luồng tải song song (mặc định 3)
       * @format int32
       * @min 1
       * @example 3
       */
      threads?: number;
      /**
       * URL đầy đủ hoặc slug của video Viet69
       * @example "https://viet69.be/clip-hot-sinh-vien-ha-noi/"
       */
      video?: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {
      Range?: string;
    };
    export type ResponseBody = StreamingResponseBody;
  }

  /**
   * @description Kiểm tra nhanh video có tồn tại theo id hay không. Trả về 404 nếu không tìm thấy.
   * @tags X-video manage
   * @name ExistsById
   * @summary Kiểm tra tồn tại video (HEAD)
   * @request HEAD:/v1/api/video_sex_remote_gitlab_db/{id}
   */
  export namespace ExistsById {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = string;
  }

  /**
   * @description Trả về thông tin video theo id, có thể lọc theo requireVideoType và bật/tắt truy vấn sub video.
   * @tags X-video manage
   * @name FindById
   * @summary Lấy chi tiết video theo id
   * @request GET:/v1/api/video_sex_remote_gitlab_db/{id}
   */
  export namespace FindById {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {
      /** @default true */
      findSubVideo?: boolean;
      requireVideoType?: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = VideoSexRemoteGitlabServiceModel;
  }

  /**
   * @description Trả về các URL phát video đã giải mã cho một video cụ thể.
   * @tags X-video manage
   * @name FindById1
   * @summary Lấy danh sách URL theo video id
   * @request GET:/v1/api/videos/urls/{id}
   */
  export namespace FindById1 {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = VideoUrlDecodeModel[];
  }

  /**
   * @description Trả về các video chưa có bản ghi URL cho type chỉ định, hỗ trợ phân trang.
   * @tags X-video manage
   * @name FindNotHaveType
   * @summary Lấy danh sách video chưa có URL theo type
   * @request GET:/v1/api/videos/urls/types/{type}/NotHave
   */
  export namespace FindNotHaveType {
    export type RequestParams = {
      type: string;
    };
    export type RequestQuery = {
      /**
       * @format int32
       * @default 10
       */
      limit?: number;
      /**
       * @format int32
       * @default 0
       */
      page?: number;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PageVideoUrlDecodeWithIdModel;
  }

  /**
   * @description Trả về 1 phần tử video ngẫu nhiên (Page) có thể lọc theo loại video.
   * @tags X-video manage
   * @name FindRandom
   * @summary Lấy ngẫu nhiên 1 video
   * @request GET:/v1/api/video_sex_remote_gitlab_db/random
   */
  export namespace FindRandom {
    export type RequestParams = {};
    export type RequestQuery = {
      requireVideoType?: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PageVideoSexRemoteGitlabServiceModel;
  }

  /**
   * @description Trả về các video URL theo loại (type), hỗ trợ phân trang.
   * @tags X-video manage
   * @name FindType
   * @summary Lấy danh sách URL theo type
   * @request GET:/v1/api/videos/urls/types/{type}
   */
  export namespace FindType {
    export type RequestParams = {
      type: string;
    };
    export type RequestQuery = {
      /**
       * @format int32
       * @default 10
       */
      limit?: number;
      /**
       * @format int32
       * @default 0
       */
      page?: number;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PageVideoUrlDecodeWithIdModel;
  }

  /**
   * @description Gọi GitHub API /user/orgs bằng token tương ứng với ID để trả về danh sách organizations có thể truy cập kèm trạng thái đã import hay chưa. Yêu cầu quyền SUPER_ADMIN.
   * @tags github-upload
   * @name GetAccessibleOrganizations
   * @summary Lấy danh sách GitHub organizations mà token có quyền truy cập
   * @request GET:/v1/github/tokens/{id}/organizations
   * @secure
   */
  export namespace GetAccessibleOrganizations {
    export type RequestParams = {
      /** ID ngẫu nhiên (UUID) của token */
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubAccessibleOrgResponse[];
  }

  /**
   * @description Truy vấn thông tin tài khoản và toàn bộ danh sách role theo từng service mà tài khoản sở hữu.
   * @tags account
   * @name GetAccountById
   * @summary Lấy thông tin chi tiết tài khoản theo ID
   * @request GET:/v1/account/{id}
   * @secure
   */
  export namespace GetAccountById {
    export type RequestParams = {
      /**
       * ID tài khoản
       * @format int64
       * @example 1
       */
      id: number;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = AccountResponse;
  }

  /**
   * @description Truy vấn danh sách tất cả tài khoản cùng toàn bộ role theo từng service (chỉ dành cho Super Admin).
   * @tags account
   * @name GetAllAccounts
   * @summary Lấy danh sách toàn bộ tài khoản
   * @request GET:/v1/account
   * @secure
   */
  export namespace GetAllAccounts {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = AccountResponse[];
  }

  /**
   * @description Truy vấn danh sách toàn bộ organization được lưu trong cơ sở dữ liệu thông qua OrganizationRepo. Hỗ trợ cờ includeRepoCount để trả về thêm tổng số repository của từng organization trong bảng repositories.
   * @tags github-upload
   * @name GetAllOrganizations
   * @summary Lấy danh sách tất cả các Organization
   * @request GET:/v1/github/orgs
   */
  export namespace GetAllOrganizations {
    export type RequestParams = {};
    export type RequestQuery = {
      /**
       * Nếu true sẽ trả về thêm tổng số repository (repoCount) của từng organization trong bảng repositories
       * @default false
       * @example false
       */
      includeRepoCount?: boolean;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubOrganizationResponse[];
  }

  /**
   * @description Truy vấn danh sách các root domain dùng để cấu hình CNAME cho GitHub Pages từ bảng github_upload.root_domains.
   * @tags github-upload
   * @name GetAllRootDomains
   * @summary Lấy danh sách root domain
   * @request GET:/v1/github/root-domains
   */
  export namespace GetAllRootDomains {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = RootDomainEntity[];
  }

  /**
   * @description Truy vấn danh sách các GitHub token trong bảng github_upload.tokens (có thể lọc riêng super token). Yêu cầu quyền SUPER_ADMIN.
   * @tags github-upload
   * @name GetAllTokens
   * @summary Lấy danh sách GitHub tokens
   * @request GET:/v1/github/tokens
   * @secure
   */
  export namespace GetAllTokens {
    export type RequestParams = {};
    export type RequestQuery = {
      /**
       * Nếu true chỉ trả về các super token
       * @default false
       * @example false
       */
      superTokenOnly?: boolean;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubTokenResponse[];
  }

  /**
   * @description Trả về danh sách phân trang các video bị lỗi gần đây sắp xếp theo retryAfter tăng dần, kèm số lần thất bại liên tiếp, phân loại lỗi và thông báo lỗi gần nhất.
   * @tags X-video manage
   * @name GetBackfillCooldowns
   * @summary Xem danh sách video đang trong thời gian chờ thử lại của job backfill
   * @request GET:/v1/api/viet69/backfill/cooldowns
   */
  export namespace GetBackfillCooldowns {
    export type RequestParams = {};
    export type RequestQuery = {
      /**
       * Số lượng phần tử tối đa trả về (1..200, mặc định 50)
       * @format int32
       * @min 1
       * @max 200
       * @default 50
       * @example 50
       */
      limit?: number;
      /**
       * Vị trí bắt đầu (mặc định 0)
       * @format int32
       * @min 0
       * @default 0
       * @example 0
       */
      offset?: number;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = Viet69BackfillCooldownResponse;
  }

  /**
   * @description Trả về cấu hình bật/tắt, backend lưu cooldown, số lượng video còn thiếu HUB_SERVER_M3U8_CUSTOM_DOMAIN theo 3 nhóm nguồn (GOOGLE, chỉ HUB_SERVER, chỉ danh mục), số lượng đang cooldown, mốc thử lại sớm nhất, kết quả lượt chạy gần nhất và bộ đếm tích lũy.
   * @tags X-video manage
   * @name GetBackfillStatus
   * @summary Xem trạng thái tổng quan job bổ sung HUB_SERVER_M3U8_CUSTOM_DOMAIN
   * @request GET:/v1/api/viet69/backfill/status
   */
  export namespace GetBackfillStatus {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = Viet69BackfillStatusResponse;
  }

  /**
   * @description Trả về tổng số commit hiện có và latest commit SHA trên branch cấu hình của từng repository (hoặc 1 repository cụ thể nếu truyền param).
   * @tags github-upload
   * @name GetCommitsSummary
   * @summary Lấy số lượng commit hiện tại của các repository
   * @request GET:/v1/github/commits/summary
   */
  export namespace GetCommitsSummary {
    export type RequestParams = {};
    export type RequestQuery = {
      /**
       * Repository cụ thể cần kiểm tra (owner/repo). Nếu bỏ trống sẽ kiểm tra toàn bộ danh sách repositories đã cấu hình.
       * @example "ABaiSt3LG9ALGNJD/jjjeJ4d8fsEc5M7g"
       */
      repository?: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubRepoCommitSummaryResponse[];
  }

  /**
   * @description Trả về các slug vừa import thất bại kèm thời điểm hết cooldown, số giây còn lại và thông báo lỗi gần nhất.
   * @tags X-video manage
   * @name GetCooldowns
   * @summary Xem danh sách slug đang trong thời gian chờ cooldown do import lỗi
   * @request GET:/v1/api/viet69/page-crawl/cooldowns
   */
  export namespace GetCooldowns {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = Viet69ImportCooldownResponse;
  }

  /**
   * @description Truy xuất metadata của file trên repository (SHA, kích thước, download URL) bằng đường dẫn file đầy đủ.
   * @tags github-upload
   * @name GetFileMetadata
   * @summary Lấy thông tin và SHA file trên GitHub
   * @request GET:/v1/github/contents/{path}
   */
  export namespace GetFileMetadata {
    export type RequestParams = {
      path: string;
    };
    export type RequestQuery = {
      /**
       * Repository theo định dạng 'owner/repo'
       * @example "ABaiSt3LG9ALGNJD/jjjeJ4d8fsEc5M7g"
       */
      repository?: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubFileContentResponse;
  }

  /**
   * @description Trả về nội dung pg_backup_last.sql.gz.manifest.json gồm tổng dung lượng, số part, SHA-256 và danh sách chunk.
   * @tags postgres-backup
   * @name GetLatestBackupManifest
   * @summary Xem thông tin manifest bản backup PostgreSQL mới nhất trên GitHub
   * @request GET:/v1/github/backup/postgres/manifest
   */
  export namespace GetLatestBackupManifest {
    export type RequestParams = {};
    export type RequestQuery = {
      branch?: string;
      folderPath?: string;
      repository?: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PostgresBackupManifest;
  }

  /**
   * @description Truy vấn thông tin chi tiết của organization theo tên org (mã định danh) từ OrganizationRepo.
   * @tags github-upload
   * @name GetOrganization
   * @summary Lấy thông tin chi tiết một Organization
   * @request GET:/v1/github/orgs/{org}
   */
  export namespace GetOrganization {
    export type RequestParams = {
      /**
       * Tên / mã organization cần tìm
       * @example "ABaiSt3LG9ALGNJD"
       */
      org: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = OrganizationEntity;
  }

  /**
   * @description Xem trước (peek, không pop khỏi queue) danh sách slug đang chờ xử lý theo thứ tự FIFO với phân trang offset/limit.
   * @tags X-video manage
   * @name GetQueue
   * @summary Xem danh sách slug video đang chờ trong queue import
   * @request GET:/v1/api/viet69/page-crawl/queue
   */
  export namespace GetQueue {
    export type RequestParams = {};
    export type RequestQuery = {
      /**
       * Số lượng phần tử tối đa trả về (1..200, mặc định 50)
       * @format int32
       * @min 1
       * @max 200
       * @default 50
       * @example 50
       */
      limit?: number;
      /**
       * Vị trí bắt đầu (mặc định 0)
       * @format int32
       * @min 0
       * @default 0
       * @example 0
       */
      offset?: number;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = Viet69ImportQueueResponse;
  }

  /**
   * @description Trả về danh sách các repository (dạng owner/repo) được cấu hình sẵn trong hệ thống.
   * @tags github-upload
   * @name GetRepositories
   * @summary Lấy danh sách các repository đã cấu hình
   * @request GET:/v1/github/repositories
   */
  export namespace GetRepositories {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = string[];
  }

  /**
   * @description Truy vấn danh sách tất cả các repository thuộc một organization từ database thông qua RepositoryRepo.
   * @tags github-upload
   * @name GetRepositoriesByOrg
   * @summary Lấy danh sách các repository của Organization trong database
   * @request GET:/v1/github/orgs/{org}/repos
   */
  export namespace GetRepositoriesByOrg {
    export type RequestParams = {
      /**
       * Tên organization cần truy vấn
       * @example "ABaiSt3LG9ALGNJD"
       */
      org: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = RepositoryEntity[];
  }

  /**
   * @description Truy vấn trực tiếp trong PostgreSQL các repository có domain NULL hoặc rỗng (tùy chọn lọc theo org), sắp xếp mới nhất trước để tránh tải toàn bộ danh sách hàng chục nghìn repo.
   * @tags github-upload
   * @name GetRepositoriesWithoutDomain
   * @summary Lấy danh sách repository chưa cấu hình domain CDN
   * @request GET:/v1/github/repositories/without-domain
   */
  export namespace GetRepositoriesWithoutDomain {
    export type RequestParams = {};
    export type RequestQuery = {
      /**
       * Tên organization cần lọc (bỏ trống để lấy trên tất cả organization)
       * @example "ABaiSt3LG9ALGNJD"
       */
      org?: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = RepositoryEntity[];
  }

  /**
   * @description Trả về tổng số repository, số đã cấu hình và số chưa cấu hình domain CDN bằng truy vấn SQL COUNT nhẹ (tùy chọn lọc theo org).
   * @tags github-upload
   * @name GetRepositoryDomainStats
   * @summary Thống kê số lượng repository theo trạng thái cấu hình domain CDN
   * @request GET:/v1/github/repositories/stats
   */
  export namespace GetRepositoryDomainStats {
    export type RequestParams = {};
    export type RequestQuery = {
      /**
       * Tên organization cần thống kê (bỏ trống để thống kê toàn bộ organization)
       * @example "ABaiSt3LG9ALGNJD"
       */
      org?: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubRepoDomainStatsResponse;
  }

  /**
   * @description Truyền query param serviceCode (ví dụ: VIDEOS_MANAGE) để lấy danh sách role của riêng service đó, hoặc bỏ trống để lấy toàn bộ.
   * @tags account
   * @name GetServiceRolesCatalog
   * @summary Lấy danh sách role theo service hoặc toàn bộ hệ thống
   * @request GET:/v1/account/roles
   */
  export namespace GetServiceRolesCatalog {
    export type RequestParams = {};
    export type RequestQuery = {
      /**
       * Mã dịch vụ (bỏ trống để lấy tất cả)
       * @example "VIDEOS_MANAGE"
       */
      serviceCode?: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = ServiceRolesCatalogResponse;
  }

  /**
   * @description Kiểm tra slug (hoặc URL đầy đủ) đã tồn tại trong DB chưa, đã có HUB_SERVER_M3U8_CUSTOM_DOMAIN chưa, đang nằm trong queue chờ, đang được import hay đang ở trạng thái cooldown lỗi.
   * @tags X-video manage
   * @name GetSlugStatus
   * @summary Kiểm tra trạng thái chi tiết của một slug Viet69
   * @request GET:/v1/api/viet69/page-crawl/slug-status
   */
  export namespace GetSlugStatus {
    export type RequestParams = {};
    export type RequestQuery = {
      /**
       * Slug hoặc URL đầy đủ của video Viet69
       * @minLength 1
       * @example "https://viet69.be/clip-hot-sinh-vien-ha-noi/"
       */
      slug: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = Viet69SlugStatusResponse;
  }

  /**
   * @description Trả về trang N kế tiếp, kích thước queue, số slug đang cooldown, cấu hình job, trạng thái đang chạy/lần chạy gần nhất và tổng bộ đếm của cả crawl job lẫn import job.
   * @tags X-video manage
   * @name GetStatus
   * @summary Xem trạng thái tổng quan job crawl trang và queue import Viet69
   * @request GET:/v1/api/viet69/page-crawl/status
   */
  export namespace GetStatus {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = Viet69PageCrawlStatusResponse;
  }

  /**
   * @description Truy vấn thông tin chi tiết của một token và thông tin account sở hữu theo ID ngẫu nhiên (UUID). Yêu cầu quyền SUPER_ADMIN.
   * @tags github-upload
   * @name GetToken
   * @summary Lấy chi tiết GitHub token
   * @request GET:/v1/github/tokens/{id}
   * @secure
   */
  export namespace GetToken {
    export type RequestParams = {
      /** ID ngẫu nhiên (UUID) của token */
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubTokenResponse;
  }

  /**
   * @description Gọi GitHub API GET /rate_limit (không trừ quota) để lấy số lượt gọi còn lại, đã dùng, giới hạn tối đa và thời điểm reset của core (theo giờ), graphql (theo giờ), search và code_search (theo phút). Yêu cầu quyền SUPER_ADMIN.
   * @tags github-upload
   * @name GetTokenRateLimit
   * @summary Kiểm tra số lượt gọi GitHub API còn lại (rate limit) của token
   * @request GET:/v1/github/tokens/{id}/rate-limit
   * @secure
   */
  export namespace GetTokenRateLimit {
    export type RequestParams = {
      /** ID ngẫu nhiên (UUID) của token cần kiểm tra hạn mức gọi */
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubTokenRateLimitResponse;
  }

  /**
   * @description Truyền vào URL hoặc slug video Viet69 để lấy title, mô tả, ảnh thumbnail, danh sách tag và tất cả nguồn phát (Google Blogger, HLS m3u8, Direct) cùng danh sách luồng tải.
   * @tags viet69
   * @name GetVideoInfo
   * @summary Lấy thông tin chi tiết video
   * @request GET:/v1/viet69/video
   */
  export namespace GetVideoInfo {
    export type RequestParams = {};
    export type RequestQuery = {
      /**
       * URL đầy đủ hoặc slug của video Viet69
       * @minLength 1
       * @example "https://viet69.be/clip-hot-sinh-vien-ha-noi/"
       */
      video: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = Viet69VideoInfoResponse;
  }

  /**
   * @description Truyền vào số trang (page) để lấy danh sách video trên trang tương ứng của Viet69.
   * @tags viet69
   * @name GetVideosByPage
   * @summary Lấy danh sách video theo trang
   * @request GET:/v1/viet69/page
   */
  export namespace GetVideosByPage {
    export type RequestParams = {};
    export type RequestQuery = {
      /**
       * Số trang cần lấy danh sách video
       * @format int32
       * @min 0
       * @default 1
       * @example 1
       */
      page?: number;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = Viet69PageResponse;
  }

  /**
   * @description Kiểm tra tồn tại theo slug. Nếu chưa tồn tại, tải chất lượng cao nhất (song song N luồng), tách thành các file nhỏ HLS fMP4 (init.mp4 + seg_XXXX.m4s + index.m3u8) thuần Java không cần ffmpeg, upload toàn bộ cùng thumbnail vào 1 GitHub repository ngẫu nhiên theo đường dẫn slug trong 1 commit duy nhất và lưu vào hệ thống với type HUB_SERVER_M3U8_CUSTOM_DOMAIN và GOOGLE. Nếu video đã tồn tại nhưng chưa có type HUB_SERVER_M3U8_CUSTOM_DOMAIN, sẽ ưu tiên tải từ URL type GOOGLE; nếu GOOGLE chết sẽ truy cập lại Viet69 để lấy endpoint mới (cập nhật GOOGLE nếu tìm được link GOOGLE mới), tiếp tục fallback sang HUB_SERVER tải m3u8 đóng gói lại thành MP4 nếu Viet69 không khả dụng; nếu video chỉ có HUB_SERVER sẽ tải từ HUB_SERVER rồi fallback Viet69, còn nếu thiếu cả GOOGLE lẫn HUB_SERVER sẽ thử truy xuất trực tiếp từ Viet69 theo slug; nếu link GOOGLE gốc đã chết và không tìm được link GOOGLE mới (kể cả khi đã import thành công qua Viet69 HLS/DIRECT, HUB_SERVER, hoặc thất bại toàn bộ nguồn) sẽ tự động xoá bản ghi GOOGLE chết đó. Khi tải thành công sẽ tách HLS fMP4, upload GitHub, bổ sung type HUB_SERVER_M3U8_CUSTOM_DOMAIN và chỉ tải/cập nhật image_url nếu video chưa có image_url.
   * @tags X-video manage
   * @name ImportFromViet69
   * @summary Import video từ slug Viet69 sang HLS fMP4 (.m3u8) trên GitHub & lưu hệ thống
   * @request POST:/v1/api/viet69/import
   */
  export namespace ImportFromViet69 {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = Viet69ImportRequest;
    export type RequestHeaders = {};
    export type ResponseBody = Viet69ImportResponse;
  }

  /**
   * @description Chỉ import các organizations nằm trong danh sách orgs gửi lên và token tương ứng với ID thực sự có quyền truy cập vào bảng github_upload.organizations. Yêu cầu quyền SUPER_ADMIN.
   * @tags github-upload
   * @name ImportSelectedOrganizations
   * @summary Import các GitHub organizations được chọn từ token
   * @request POST:/v1/github/tokens/{id}/organizations/import
   * @secure
   */
  export namespace ImportSelectedOrganizations {
    export type RequestParams = {
      /** ID ngẫu nhiên (UUID) của token */
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = GitHubImportOrganizationsRequest;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubImportOrganizationsResponse;
  }

  /**
   * @description Đọc danh sách owner_account_usernames của organization, lọc các account có role=admin, tìm token active tương ứng trong bảng github_upload.tokens để mời user (truyền username hoặc targetTokenId) với quyền admin; nếu user đang là member sẽ tự động nâng cấp lên admin. Yêu cầu quyền SUPER_ADMIN.
   * @tags github-upload
   * @name InviteMember
   * @summary Mời hoặc nâng cấp thành viên lên quyền admin trong Organization bằng token của account admin
   * @request POST:/v1/github/orgs/{org}/members/invite
   * @secure
   */
  export namespace InviteMember {
    export type RequestParams = {
      /**
       * Tên (slug/login) của GitHub organization
       * @example "ABaiSt3LG9ALGNJD"
       */
      org: string;
    };
    export type RequestQuery = {};
    export type RequestBody = GitHubInviteOrgMemberRequest;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubOrgInviteMemberResponse;
  }

  /**
   * @description Dùng token quản trị org (theo ID) gọi GitHub API PUT /orgs/{org}/memberships/{username} với role=admin để gửi lời mời quyền admin cho user (hoặc nâng cấp sang admin nếu đang là member). Yêu cầu quyền SUPER_ADMIN.
   * @tags github-upload
   * @name InviteMemberToOrg
   * @summary Mời hoặc nâng cấp một user trong GitHub Organization lên quyền admin
   * @request POST:/v1/github/tokens/{id}/organizations/{org}/invitations
   * @secure
   */
  export namespace InviteMemberToOrg {
    export type RequestParams = {
      /** ID ngẫu nhiên (UUID) của token có quyền quản trị organization */
      id: string;
      /** Tên (slug/login) của GitHub organization */
      org: string;
    };
    export type RequestQuery = {};
    export type RequestBody = GitHubInviteOrgMemberRequest;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubOrgInviteMemberResponse;
  }

  /**
   * @description Ưu tiên tìm token admin active khác của organization (trong owner_account_usernames) để xoá thành viên/huỷ lời mời qua DELETE /orgs/{org}/memberships/{username}; nếu không có token admin khác và chính token đích đang là admin của org thì tự rời bằng chính token đó. Tự động đồng bộ lại danh sách thành viên của org sau khi hoàn tất. Yêu cầu quyền SUPER_ADMIN.
   * @tags github-upload
   * @name LeaveOrganization
   * @summary Rời khỏi một GitHub Organization cho token đích
   * @request POST:/v1/github/tokens/{id}/organizations/{org}/leave
   * @secure
   */
  export namespace LeaveOrganization {
    export type RequestParams = {
      /** ID ngẫu nhiên (UUID) của token đích cần rời khỏi organization */
      id: string;
      /** Tên (slug/login) của GitHub organization */
      org: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubOrgLeaveResponse;
  }

  /**
   * @description Gọi GitHub API /user/memberships/orgs bằng token tương ứng với ID để lấy danh sách lời mời tham gia organization (mặc định state=pending; hỗ trợ pending, active, all). Yêu cầu quyền SUPER_ADMIN.
   * @tags github-upload
   * @name ListOrgInvitations
   * @summary Lấy danh sách yêu cầu/lời mời thêm vào GitHub Organization của user
   * @request GET:/v1/github/tokens/{id}/org-invitations
   * @secure
   */
  export namespace ListOrgInvitations {
    export type RequestParams = {
      /** ID ngẫu nhiên (UUID) của token */
      id: string;
    };
    export type RequestQuery = {
      /**
       * Lọc theo trạng thái lời mời: pending (mặc định), active, hoặc all
       * @default "pending"
       * @example "pending"
       */
      state?: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubOrgInvitationResponse[];
  }

  /**
   * @description Trả về toàn bộ các bản ghi trong bảng github_upload.pending_domain_deploys đang chờ domain_url truy cập được.
   * @tags github-upload
   * @name ListPending
   * @summary Lấy danh sách các file đang chờ deploy lên domain_url
   * @request GET:/v1/github/pending-deploys
   */
  export namespace ListPending {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PendingDomainDeployResponse[];
  }

  /**
   * @description Xác thực tài khoản bằng username/email + password. Nếu truyền serviceCode, token sẽ tự động resolve role của service đó (nếu là SuperAdmin sẽ luôn có quyền tối cao SUPER_ADMIN).
   * @tags account
   * @name Login
   * @summary Đăng nhập tài khoản đa hệ thống
   * @request POST:/v1/account/login
   */
  export namespace Login {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = LoginRequest;
    export type RequestHeaders = {};
    export type ResponseBody = AuthResponse;
  }

  /**
   * @description Trả về danh sách video mới theo phân trang, hỗ trợ lọc requireVideoType.
   * @tags X-video manage
   * @name NewVideo
   * @summary Lấy danh sách video mới
   * @request GET:/v1/api/video_sex_remote_gitlab_db
   */
  export namespace NewVideo {
    export type RequestParams = {};
    export type RequestQuery = {
      /**
       * @format int32
       * @default 10
       */
      limit?: number;
      /**
       * @format int32
       * @default 0
       */
      page?: number;
      requireVideoType?: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PageVideoSexRemoteGitlabServiceModel;
  }

  /**
   * @description Pull danh sách thành viên (accountUsername và role: admin/member) của organization từ GitHub API và lưu vào cột owner_account_usernames của bảng github_upload.organizations. Yêu cầu quyền SUPER_ADMIN.
   * @tags github-upload
   * @name PullOrgAccounts
   * @summary Pull danh sách account và role của Organization từ GitHub
   * @request POST:/v1/github/orgs/{org}/owners/pull
   * @secure
   */
  export namespace PullOrgAccounts {
    export type RequestParams = {
      /**
       * Tên (slug/login) của GitHub organization
       * @example "ABaiSt3LG9ALGNJD"
       */
      org: string;
    };
    export type RequestQuery = {
      /** ID của token dùng để pull từ GitHub (tùy chọn; bỏ trống sẽ tự chọn token active) */
      tokenId?: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubOrgOwnersSyncResponse;
  }

  /**
   * @description Duyệt toàn bộ repository thuộc Organization trong database, đọc domain đang cấu hình trên GitHub (GitHub Pages / file CNAME) và đồng bộ lại vào database nếu có sự khác biệt.
   * @tags github-upload
   * @name PullOrgRepoDomains
   * @summary Pull lại cấu hình domain từ GitHub cho toàn bộ repository của Organization
   * @request POST:/v1/github/orgs/{org}/repos/domain/pull
   */
  export namespace PullOrgRepoDomains {
    export type RequestParams = {
      /**
       * Tên organization cần đồng bộ domain
       * @example "ABaiSt3LG9ALGNJD"
       */
      org: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubPullRepoDomainResponse[];
  }

  /**
   * @description Đọc domain đang cấu hình trên GitHub (ưu tiên GitHub Pages CNAME, fallback sang file CNAME trên branch cấu hình) và đồng bộ lại vào database nếu khác với dữ liệu hiện tại.
   * @tags github-upload
   * @name PullRepoDomain
   * @summary Pull lại cấu hình domain từ GitHub cho một repository
   * @request POST:/v1/github/orgs/{org}/repos/{repo}/domain/pull
   */
  export namespace PullRepoDomain {
    export type RequestParams = {
      /**
       * Tên organization sở hữu repo
       * @example "ABaiSt3LG9ALGNJD"
       */
      org: string;
      /**
       * Tên repository cần pull domain
       * @example "my-repo"
       */
      repo: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubPullRepoDomainResponse;
  }

  /**
   * @description Tạo tài khoản dùng chung cho toàn bộ hệ sinh thái (web, mobile app). Có thể truyền serviceCode để tự động gắn quyền USER ban đầu.
   * @tags account
   * @name Register
   * @summary Đăng ký tài khoản mới
   * @request POST:/v1/account/register
   */
  export namespace Register {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = RegisterRequest;
    export type RequestHeaders = {};
    export type ResponseBody = AuthResponse;
  }

  /**
   * @description Đọc danh sách owner_account_usernames của organization, lọc các account có role=admin, tìm token active tương ứng trong bảng github_upload.tokens để xoá thành viên hoặc hủy lời mời đang chờ qua DELETE /orgs/{org}/memberships/{username}. Yêu cầu quyền SUPER_ADMIN.
   * @tags github-upload
   * @name RemoveMember
   * @summary Xoá thành viên khỏi Organization bằng token của account admin
   * @request DELETE:/v1/github/orgs/{org}/members/{username}
   * @secure
   */
  export namespace RemoveMember {
    export type RequestParams = {
      /**
       * Tên (slug/login) của GitHub organization
       * @example "ABaiSt3LG9ALGNJD"
       */
      org: string;
      /** GitHub username cần xoá khỏi organization */
      username: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubOrgRemoveMemberResponse;
  }

  /**
   * @description Gỡ bỏ phân quyền của tài khoản trên một dịch vụ xác định.
   * @tags account
   * @name RemoveServiceRole
   * @summary Xóa vai trò của tài khoản trên dịch vụ cụ thể
   * @request DELETE:/v1/account/{id}/roles/{serviceCode}
   * @secure
   */
  export namespace RemoveServiceRole {
    export type RequestParams = {
      /**
       * ID tài khoản
       * @format int64
       * @example 1
       */
      id: number;
      /**
       * Mã dịch vụ
       * @example "VIDEOS_MANAGE"
       */
      serviceCode: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = AccountResponse;
  }

  /**
   * @description Tra cứu 1 lần trong DB cho nhiều domain_url, tự động fallback sang download_url nếu đang chờ deploy.
   * @tags github-upload
   * @name ResolveBatch
   * @summary Resolve hàng loạt link truy cập thực tế cho danh sách domain_url
   * @request POST:/v1/github/pending-deploys/resolve-batch
   */
  export namespace ResolveBatch {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PendingDomainBatchResolveRequest;
    export type RequestHeaders = {};
    export type ResponseBody = PendingDomainUrlResolveResponse[];
  }

  /**
   * @description Nếu domain_url vẫn còn trong bảng pending (chưa deploy xong), trả về effective_url là download_url; nếu đã deploy xong thì trả về domain_url.
   * @tags github-upload
   * @name ResolveUrl
   * @summary Resolve link truy cập thực tế cho 1 domain_url
   * @request GET:/v1/github/pending-deploys/resolve
   */
  export namespace ResolveUrl {
    export type RequestParams = {};
    export type RequestQuery = {
      /** Custom domain URL cần kiểm tra/resolve */
      domainUrl: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PendingDomainUrlResolveResponse;
  }

  /**
   * @description Cho phép user chọn ACCEPT (đồng ý qua PATCH /user/memberships/orgs/{org} với state=active) hoặc DECLINE (từ chối/hủy lời mời qua DELETE /orgs/{org}/memberships/{username}). Yêu cầu quyền SUPER_ADMIN.
   * @tags github-upload
   * @name RespondToOrgInvitation
   * @summary Đồng ý hoặc từ chối yêu cầu thêm vào GitHub Organization
   * @request POST:/v1/github/tokens/{id}/org-invitations/{org}/respond
   * @secure
   */
  export namespace RespondToOrgInvitation {
    export type RequestParams = {
      /** ID ngẫu nhiên (UUID) của token */
      id: string;
      /** Tên (slug/login) của GitHub organization */
      org: string;
    };
    export type RequestQuery = {};
    export type RequestBody = GitHubOrgInvitationActionRequest;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubOrgInvitationActionResponse;
  }

  /**
   * @description Tải toàn bộ các phần chunk (hoặc file đơn cũ pg_backup_last.sql.gz), kiểm tra checksum SHA-256, ghép lại và phục hồi vào PostgreSQL.
   * @tags postgres-backup
   * @name RestoreFromBackup
   * @summary Phục hồi PostgreSQL từ bản backup mới nhất trên GitHub
   * @request POST:/v1/github/backup/postgres/restore
   */
  export namespace RestoreFromBackup {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostgresRestoreRequest;
    export type RequestHeaders = {};
    export type ResponseBody = PostgresRestoreResult;
  }

  /**
   * @description Lưu một bản ghi `video_url` vào bảng `video_sex_remote_gitlab_db_video_url`.
   * @tags X-video manage
   * @name Save
   * @summary Lưu URL video
   * @request POST:/v1/api/video_sex_remote_gitlab_db_video_url
   */
  export namespace Save {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = VideoUrlSaveRequest;
    export type RequestHeaders = {};
    export type ResponseBody = string;
  }

  /**
   * @description Thu gọn toàn bộ lịch sử commit về đúng 2 commit (Commit #1: Root 404.html; Commit #2: Squashed state commit chứa toàn bộ 100% dữ liệu file hiện tại). Đảm bảo không mất bất kỳ file nào. (Yêu cầu đăng nhập quyền SUPER_ADMIN).
   * @tags github-upload
   * @name SquashCommits
   * @summary Gộp toàn bộ commit của repository về đúng 2 commit duy nhất
   * @request POST:/v1/github/commits/squash
   * @secure
   */
  export namespace SquashCommits {
    export type RequestParams = {};
    export type RequestQuery = {
      /**
       * Repository cần gộp (owner/repo). Nếu bỏ trống sẽ tự động chọn ngẫu nhiên từ danh sách cấu hình.
       * @example "ABaiSt3LG9ALGNJD/jjjeJ4d8fsEc5M7g"
       */
      repository?: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubSquashCommitsResponse;
  }

  /**
   * @description Gọi GitHub API /user bằng token tương ứng với ID để cập nhật lại thông tin account (id, username, name, email, type). Yêu cầu quyền SUPER_ADMIN.
   * @tags github-upload
   * @name SyncAccountInfo
   * @summary Đồng bộ lại thông tin GitHub account cho token
   * @request POST:/v1/github/tokens/{id}/sync-account
   * @secure
   */
  export namespace SyncAccountInfo {
    export type RequestParams = {
      /** ID ngẫu nhiên (UUID) của token cần đồng bộ thông tin account */
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubTokenResponse;
  }

  /**
   * @description Tạo bản sao lưu gộp các schema PostgreSQL thành pg_backup_last.sql.gz, tự động chia nhỏ thành nhiều part kèm manifest.json và upload nguyên tử (1 commit) lên GitHub.
   * @tags postgres-backup
   * @name TriggerBackupNow
   * @summary Kích hoạt sao lưu PostgreSQL (pg_backup_last.sql.gz) chia nhỏ theo chunk lên GitHub
   * @request POST:/v1/github/backup/postgres
   */
  export namespace TriggerBackupNow {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PostgresBackupResult;
  }

  /**
   * @description Chạy kiểm tra HTTP tới các domain_url trong bảng pending và xoá các row đã truy cập thành công.
   * @tags github-upload
   * @name TriggerDeployCheck
   * @summary Kích hoạt kiểm tra ngay các domain_url đang chờ deploy
   * @request POST:/v1/github/pending-deploys/check
   */
  export namespace TriggerDeployCheck {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PendingDomainDeployCheckResult;
  }

  /**
   * @description Cập nhật thông tin category dựa trên payload truyền vào.
   * @tags X-video manage
   * @name Update
   * @summary Cập nhật category
   * @request PATCH:/v1/api/category
   */
  export namespace Update {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = CategoryUpsertRequest;
    export type RequestHeaders = {};
    export type ResponseBody = boolean;
  }

  /**
   * @description Cập nhật trường `imageUrl` cho video theo `id`.
   * @tags X-video manage
   * @name UpdateImageUrl
   * @summary Cập nhật image URL của video
   * @request PATCH:/v1/api/video_sex_remote_gitlab_db/image_url
   */
  export namespace UpdateImageUrl {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = UpdateVideoImageUrlRequest;
    export type RequestHeaders = {};
    export type ResponseBody = UpdateVideoImageUrlResponse;
  }

  /**
   * @description Cập nhật cờ isSuperToken và trạng thái kích hoạt isActive của token theo ID. Yêu cầu quyền SUPER_ADMIN.
   * @tags github-upload
   * @name UpdateToken
   * @summary Cập nhật thông tin GitHub token
   * @request PUT:/v1/github/tokens/{id}
   * @secure
   */
  export namespace UpdateToken {
    export type RequestParams = {
      /** ID ngẫu nhiên (UUID) của token cần cập nhật */
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = GitHubTokenUpdateRequest;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubTokenResponse;
  }

  /**
   * @description Tải file lên thư mục GitHub repository bằng multipart/form-data. Nếu không truyền repository sẽ tự động chọn ngẫu nhiên 1 repository từ danh sách cấu hình. Cờ randomFileName cho phép tự động tạo tên file ngẫu nhiên với prefix yyyyMMddHHmmss.
   * @tags github-upload
   * @name UploadFile
   * @summary Upload file nhị phân/văn bản (Multipart)
   * @request POST:/v1/github/upload/file
   */
  export namespace UploadFile {
    export type RequestParams = {};
    export type RequestQuery = {
      /**
       * Commit message mô tả lần tải lên
       * @example "Upload image via API"
       */
      commitMessage?: string;
      /**
       * Thư mục lưu trữ trên repo (ví dụ: 'assets/images' hoặc để trống lưu tại root)
       * @example "assets/images"
       */
      path?: string;
      /**
       * Cờ cho phép tạo tên file ngẫu nhiên (prefix ngày giờ phút giây yyyyMMddHHmmss + random uuid) tránh trùng lặp
       * @default false
       * @example false
       */
      randomFileName?: boolean;
      /**
       * Repository đích theo định dạng 'owner/repo'. Nếu để trống hoặc null sẽ tự động random chọn 1 repo trong cấu hình.
       * @example "ABaiSt3LG9ALGNJD/jjjeJ4d8fsEc5M7g"
       */
      repository?: string;
    };
    export type RequestBody = UploadFilePayload;
    export type RequestHeaders = {};
    export type ResponseBody = GitHubUploadResponse;
  }

  /**
   * @description Upsert category theo dữ liệu gửi lên. Nếu đã tồn tại sẽ cập nhật thông tin hiện có.
   * @tags X-video manage
   * @name Upsert
   * @summary Tạo hoặc cập nhật category
   * @request POST:/v1/api/category
   */
  export namespace Upsert {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = CategoryUpsertRequest;
    export type RequestHeaders = {};
    export type ResponseBody = Record<string, number>;
  }

  /**
   * @description Trả về video thuộc một category, hỗ trợ page/limit và lọc theo requireVideoType.
   * @tags X-video manage
   * @name VideoByCategory
   * @summary Lấy video theo category
   * @request GET:/v1/api/video_sex_remote_gitlab_db/category/{category}
   */
  export namespace VideoByCategory {
    export type RequestParams = {
      category: string;
    };
    export type RequestQuery = {
      /**
       * @format int32
       * @default 10
       */
      limit?: number;
      /**
       * @format int32
       * @default 0
       */
      page?: number;
      requireVideoType?: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PageVideoSexRemoteGitlabServiceModel;
  }
}
