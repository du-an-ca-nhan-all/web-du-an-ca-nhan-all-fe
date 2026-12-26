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
  AccessFileParams,
  AccountResponse,
  AssignRoleRequest,
  AssignServiceRoleParams,
  AuthResponse,
  AutoJoinOrganizationParams,
  CategoryServiceModel,
  CategoryUpsertRequest,
  CheckAccountStatusParams,
  CheckOrgRepositoriesExistenceParams,
  CheckOrganizationExistenceParams,
  CheckRepositoryExistenceParams,
  CheckTokenOrgAccessParams,
  CheckTokenRepoAccessParams,
  ConfigureDefaultRepoParams,
  CountParams,
  CreateForkRepositoryParams,
  CreateRepositoryParams,
  CreateVideoRequest,
  DeleteOrganizationParams,
  DeleteParams,
  DeleteRepositoryParams,
  DeleteRootDomainParams,
  DeleteTokenParams,
  DownloadVideoParams,
  ExistsByIdParams,
  FindById1Params,
  FindByIdParams,
  FindNotHaveTypeParams,
  FindRandomParams,
  FindTypeParams,
  GetAccessibleOrganizationsParams,
  GetAccountByIdParams,
  GetAllOrganizationsParams,
  GetAllTokensParams,
  GetBackfillCooldownsParams,
  GetCommitsSummaryParams,
  GetFileMetadataParams,
  GetLatestBackupManifestParams,
  GetOrganizationParams,
  GetQueueParams,
  GetRepositoriesByOrgParams,
  GetRepositoriesWithoutDomainParams,
  GetRepositoryDomainStatsParams,
  GetServiceRolesCatalogParams,
  GetSlugStatusParams,
  GetTokenParams,
  GetTokenRateLimitParams,
  GetVideoInfoParams,
  GetVideosByPageParams,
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
  ImportSelectedOrganizationsParams,
  InviteMemberParams,
  InviteMemberToOrgParams,
  LeaveOrganizationParams,
  ListOrgInvitationsParams,
  LoginRequest,
  NewVideoParams,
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
  PullOrgAccountsParams,
  PullOrgRepoDomainsParams,
  PullRepoDomainParams,
  RegisterRequest,
  RemoveMemberParams,
  RemoveServiceRoleParams,
  RepositoryEntity,
  ResolveUrlParams,
  RespondToOrgInvitationParams,
  RootDomainEntity,
  ServiceRolesCatalogResponse,
  SquashCommitsParams,
  StreamingResponseBody,
  SyncAccountInfoParams,
  UpdateTokenParams,
  UpdateVideoImageUrlRequest,
  UpdateVideoImageUrlResponse,
  UploadFileParams,
  UploadFilePayload,
  VideoByCategoryParams,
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
import { ContentType, HttpClient, RequestParams } from "./http-client";

export class V1<SecurityDataType = unknown> {
  http: HttpClient<SecurityDataType>;

  constructor(http: HttpClient<SecurityDataType>) {
    this.http = http;
  }

  /**
   * @description Decode Base62 để lấy domain_url gốc. Nếu domain_url vẫn còn trong bảng github_upload.pending_domain_deploys thì backend tải từ download_url và stream trả về cho client; nếu đã deploy xong (không còn trong bảng) thì trả về HTTP 301 chuyển hướng về domain_url.
   *
   * @tags github-upload
   * @name AccessFile
   * @summary Truy cập file qua Base62 của domain_url
   * @request GET:/v1/files/{encodedDomainUrl}/{fileName}
   */
  accessFile = (
    { encodedDomainUrl, fileName }: AccessFileParams,
    params: RequestParams = {},
  ) =>
    this.http.request<StreamingResponseBody, any>({
      path: `/v1/files/${encodedDomainUrl}/${fileName}`,
      method: "GET",
      ...params,
    });
  /**
   * @description Cho phép Super Admin gán vai trò (ADMIN, MODERATOR, VIP, USER...) cho tài khoản ở một dịch vụ xác định.
   *
   * @tags account
   * @name AssignServiceRole
   * @summary Gán hoặc cập nhật vai trò (Role) cho tài khoản trên dịch vụ cụ thể
   * @request PUT:/v1/account/{id}/roles
   * @secure
   */
  assignServiceRole = (
    { id }: AssignServiceRoleParams,
    data: AssignRoleRequest,
    params: RequestParams = {},
  ) =>
    this.http.request<AccountResponse, any>({
      path: `/v1/account/${id}/roles`,
      method: "PUT",
      body: data,
      secure: true,
      type: ContentType.Json,
      ...params,
    });
  /**
   * @description Hệ thống kiểm tra quyền hiện tại của token đích: nếu chưa có quyền hoặc lời mời đang chờ là member thì tìm token admin của org để gửi/cập nhật lời mời với role=admin và đồng ý luôn; nếu đang là member active thì tự động nâng cấp lên role=admin. Yêu cầu quyền SUPER_ADMIN.
   *
   * @tags github-upload
   * @name AutoJoinOrganization
   * @summary Tự động tìm token admin của org, mời/nâng cấp user lên quyền admin và đồng ý luôn
   * @request POST:/v1/github/tokens/{id}/organizations/{org}/auto-join
   * @secure
   */
  autoJoinOrganization = (
    { id, org }: AutoJoinOrganizationParams,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubOrgAutoJoinResponse, any>({
      path: `/v1/github/tokens/${id}/organizations/${org}/auto-join`,
      method: "POST",
      secure: true,
      ...params,
    });
  /**
   * @description Trả về toàn bộ category đang có trong hệ thống video manage.
   *
   * @tags X-video manage
   * @name Categorys
   * @summary Lấy danh sách category
   * @request GET:/v1/api/category
   */
  categorys = (params: RequestParams = {}) =>
    this.http.request<CategoryServiceModel[], any>({
      path: `/v1/api/category`,
      method: "GET",
      ...params,
    });
  /**
   * @description Trả về toàn bộ category hiện dùng trong kho video.
   *
   * @tags X-video manage
   * @name Categorys1
   * @summary Lấy danh sách category video
   * @request GET:/v1/api/video_sex_remote_gitlab_db/categorys
   */
  categorys1 = (params: RequestParams = {}) =>
    this.http.request<CategoryServiceModel[], any>({
      path: `/v1/api/video_sex_remote_gitlab_db/categorys`,
      method: "GET",
      ...params,
    });
  /**
   * @description Gọi GitHub API (/user và kiểm tra profile công khai /users/{username}) để xác định trạng thái account (ACTIVE, LOCKED, INVALID_TOKEN, RATE_LIMITED, FORBIDDEN, ERROR) và cập nhật cột account_status trong bảng github_upload.tokens. Yêu cầu quyền SUPER_ADMIN.
   *
   * @tags github-upload
   * @name CheckAccountStatus
   * @summary Kiểm tra trạng thái GitHub account của token
   * @request POST:/v1/github/tokens/{id}/check-status
   * @secure
   */
  checkAccountStatus = (
    { id }: CheckAccountStatusParams,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubTokenAccountStatusResponse, any>({
      path: `/v1/github/tokens/${id}/check-status`,
      method: "POST",
      secure: true,
      ...params,
    });
  /**
   * @description Kiểm tra organization còn tồn tại công khai (EXISTS), bị gắn cờ ẩn công khai (FLAGGED - 'Several of your organizations have been flagged') hay đã bị xoá (DELETED). Nếu DELETED hoặc FLAGGED sẽ tự động đánh dấu toàn bộ repository con theo trạng thái đó. (Yêu cầu SUPER_ADMIN).
   *
   * @tags github-upload
   * @name CheckOrganizationExistence
   * @summary Kiểm tra trạng thái tồn tại / bị gắn cờ trên GitHub của một Organization
   * @request POST:/v1/github/orgs/{org}/check-existence
   * @secure
   */
  checkOrganizationExistence = (
    { org }: CheckOrganizationExistenceParams,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubOrgExistenceCheckResponse, any>({
      path: `/v1/github/orgs/${org}/check-existence`,
      method: "POST",
      secure: true,
      ...params,
    });
  /**
   * @description Kiểm tra độc lập từng repository thuộc organization chỉ định và trả về báo cáo tổng hợp. (Yêu cầu SUPER_ADMIN).
   *
   * @tags github-upload
   * @name CheckOrgRepositoriesExistence
   * @summary Kiểm tra trạng thái tồn tại trên GitHub cho toàn bộ Repository của một Organization
   * @request POST:/v1/github/orgs/{org}/repos/check-existence
   * @secure
   */
  checkOrgRepositoriesExistence = (
    { org }: CheckOrgRepositoriesExistenceParams,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubBatchRepoExistenceCheckResponse, any>({
      path: `/v1/github/orgs/${org}/repos/check-existence`,
      method: "POST",
      secure: true,
      ...params,
    });
  /**
   * @description Kiểm tra một repository cụ thể còn tồn tại hay đã bị xoá trên GitHub bằng super token đang hoạt động. (Yêu cầu SUPER_ADMIN).
   *
   * @tags github-upload
   * @name CheckRepositoryExistence
   * @summary Kiểm tra trạng thái tồn tại trên GitHub của một Repository
   * @request POST:/v1/github/orgs/{org}/repos/{repo}/check-existence
   * @secure
   */
  checkRepositoryExistence = (
    { org, repo }: CheckRepositoryExistenceParams,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubRepoExistenceCheckResponse, any>({
      path: `/v1/github/orgs/${org}/repos/${repo}/check-existence`,
      method: "POST",
      secure: true,
      ...params,
    });
  /**
   * @description Chỉ kiểm tra xem token (theo ID) có quyền truy cập vào organization chỉ định hay không (không kiểm tra toàn bộ). Yêu cầu quyền SUPER_ADMIN.
   *
   * @tags github-upload
   * @name CheckTokenOrgAccess
   * @summary Kiểm tra quyền truy cập của token với 1 organization cụ thể
   * @request GET:/v1/github/tokens/{id}/organizations/{org}/check-access
   * @secure
   */
  checkTokenOrgAccess = (
    { id, org }: CheckTokenOrgAccessParams,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubTokenOrgAccessCheckResponse, any>({
      path: `/v1/github/tokens/${id}/organizations/${org}/check-access`,
      method: "GET",
      secure: true,
      ...params,
    });
  /**
   * @description Chỉ kiểm tra xem token (theo ID) có quyền truy cập và ghi (push/admin) vào repository chỉ định hay không (không kiểm tra toàn bộ). Yêu cầu quyền SUPER_ADMIN.
   *
   * @tags github-upload
   * @name CheckTokenRepoAccess
   * @summary Kiểm tra quyền truy cập của token với 1 repository cụ thể
   * @request GET:/v1/github/tokens/{id}/organizations/{org}/repositories/{repo}/check-access
   * @secure
   */
  checkTokenRepoAccess = (
    { id, org, repo }: CheckTokenRepoAccessParams,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubTokenRepoAccessCheckResponse, any>({
      path: `/v1/github/tokens/${id}/organizations/${org}/repositories/${repo}/check-access`,
      method: "GET",
      secure: true,
      ...params,
    });
  /**
   * @description Tự động tạo nhánh cấu hình (github.upload.branch) kèm trang 404.html theo logic hiện có, tạo/cập nhật file CNAME với nội dung '{repo}.{rootDomain}', cấu hình GitHub Pages trỏ vào branch cấu hình và cập nhật domain trong database.
   *
   * @tags github-upload
   * @name ConfigureDefaultRepo
   * @summary Cấu hình mặc định cho repository (404.html, CNAME, GitHub Pages)
   * @request POST:/v1/github/orgs/{org}/repos/{repo}/default-config
   */
  configureDefaultRepo = (
    { org, repo }: ConfigureDefaultRepoParams,
    data: GitHubRepoDefaultConfigRequest,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubRepoDefaultConfigResponse, any>({
      path: `/v1/github/orgs/${org}/repos/${repo}/default-config`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      ...params,
    });
  /**
   * @description Trả về tổng số bản ghi video thuộc category chỉ định.
   *
   * @tags X-video manage
   * @name Count
   * @summary Đếm số video theo category
   * @request GET:/v1/api/category_with_video/{category}/count
   */
  count = ({ category }: CountParams, params: RequestParams = {}) =>
    this.http.request<Record<string, number>, any>({
      path: `/v1/api/category_with_video/${category}/count`,
      method: "GET",
      ...params,
    });
  /**
   * @description Fork một repository (mặc định là 'https://github.com/apache/kafka' hoặc repository URL bất kỳ) sang Organization và đặt tên mới theo ý muốn của bạn. Thông tin được lưu vào OrganizationRepo và RepositoryRepo. (Yêu cầu đăng nhập quyền SUPER_ADMIN).
   *
   * @tags github-upload
   * @name CreateForkRepository
   * @summary Fork repository cho Organization với tên tự đặt (Loại 2)
   * @request POST:/v1/github/orgs/{org}/repos/fork
   * @secure
   */
  createForkRepository = (
    { org }: CreateForkRepositoryParams,
    data: GitHubCreateForkRepoRequest,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubCreateRepoResponse, any>({
      path: `/v1/github/orgs/${org}/repos/fork`,
      method: "POST",
      body: data,
      secure: true,
      type: ContentType.Json,
      ...params,
    });
  /**
   * @description Endpoint hợp nhất cho phép tạo repo mới bằng cách chọn type: BLANK (repo trắng có readme/gitignore) hoặc FORK (fork từ https://github.com/apache/kafka hoặc repo khác với tên tự chọn). Tự động lưu vào OrganizationRepo và RepositoryRepo.
   *
   * @tags github-upload
   * @name CreateRepository
   * @summary Tạo mới repository tổng hợp cho Organization (hỗ trợ BLANK hoặc FORK)
   * @request POST:/v1/github/orgs/{org}/repos
   */
  createRepository = (
    { org }: CreateRepositoryParams,
    data: GitHubCreateRepoRequest,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubCreateRepoResponse, any>({
      path: `/v1/github/orgs/${org}/repos`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      ...params,
    });
  /**
   * @description Thêm một root domain (ví dụ: quickgg.top) vào bảng github_upload.root_domains.
   *
   * @tags github-upload
   * @name CreateRootDomain
   * @summary Thêm mới root domain
   * @request POST:/v1/github/root-domains
   */
  createRootDomain = (
    data: GitHubRootDomainRequest,
    params: RequestParams = {},
  ) =>
    this.http.request<RootDomainEntity, any>({
      path: `/v1/github/root-domains`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      ...params,
    });
  /**
   * @description Lưu GitHub token mới vào bảng github_upload.tokens với token và cờ isSuperToken. Tự động sinh ID ngẫu nhiên (UUID), mặc định isActive = true và tự động fetch thông tin account từ GitHub API /user. Yêu cầu quyền SUPER_ADMIN.
   *
   * @tags github-upload
   * @name CreateToken
   * @summary Thêm mới GitHub token
   * @request POST:/v1/github/tokens
   * @secure
   */
  createToken = (data: GitHubTokenCreateRequest, params: RequestParams = {}) =>
    this.http.request<GitHubTokenResponse, any>({
      path: `/v1/github/tokens`,
      method: "POST",
      body: data,
      secure: true,
      type: ContentType.Json,
      ...params,
    });
  /**
   * @description Lưu mới thông tin video vào kho `video_sex_remote_gitlab_db` cùng metadata category.
   *
   * @tags X-video manage
   * @name CreateVideo
   * @summary Tạo mới video
   * @request POST:/v1/api/video_sex_remote_gitlab_db
   */
  createVideo = (data: CreateVideoRequest, params: RequestParams = {}) =>
    this.http.request<CreateVideoRequest, any>({
      path: `/v1/api/video_sex_remote_gitlab_db`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      ...params,
    });
  /**
   * @description Xoá video theo `video_id` và `video_type`. Dùng cho tác vụ quản trị dữ liệu.
   *
   * @tags X-video manage
   * @name Delete
   * @summary Xoá video theo id và loại
   * @request DELETE:/v1/api/video_sex_remote_gitlab_db/{video_id}/{video_type}
   */
  delete = ({ videoId, videoType }: DeleteParams, params: RequestParams = {}) =>
    this.http.request<string, any>({
      path: `/v1/api/video_sex_remote_gitlab_db/${videoId}/${videoType}`,
      method: "DELETE",
      ...params,
    });
  /**
   * @description Xoá hàng loạt các organization mang trạng thái DELETED và/hoặc FLAGGED trong hệ thống (mặc định DELETED; truyền targetStatuses để chọn FLAGGED/DELETED), tự động xoá tất cả repository con và pending domain deploys liên quan. (Yêu cầu SUPER_ADMIN).
   *
   * @tags github-upload
   * @name DeleteDeletedOrganizations
   * @summary Xoá hàng loạt các Organization đã bị xoá hoặc bị gắn cờ (kèm toàn bộ Repository con)
   * @request POST:/v1/github/orgs/delete-deleted
   * @secure
   */
  deleteDeletedOrganizations = (
    data: GitHubBatchDeleteOrgsRequest,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubBatchDeleteOrgsResponse, any>({
      path: `/v1/github/orgs/delete-deleted`,
      method: "POST",
      body: data,
      secure: true,
      type: ContentType.Json,
      ...params,
    });
  /**
   * @description Xoá hàng loạt các repository mang trạng thái DELETED và/hoặc FLAGGED trong hệ thống (mặc định DELETED; truyền targetStatuses để chọn FLAGGED/DELETED), giữ nguyên organization cha. (Yêu cầu SUPER_ADMIN).
   *
   * @tags github-upload
   * @name DeleteDeletedRepositories
   * @summary Xoá hàng loạt các Repository đã bị xoá hoặc bị gắn cờ
   * @request POST:/v1/github/repositories/delete-deleted
   * @secure
   */
  deleteDeletedRepositories = (
    data: GitHubBatchDeleteReposRequest,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubBatchDeleteReposResponse, any>({
      path: `/v1/github/repositories/delete-deleted`,
      method: "POST",
      body: data,
      secure: true,
      type: ContentType.Json,
      ...params,
    });
  /**
   * @description Xoá nguyên tử organization, toàn bộ repository thuộc organization đó và các bản ghi pending domain deploy liên quan trong hệ thống nội bộ (không xoá trên GitHub). (Yêu cầu SUPER_ADMIN).
   *
   * @tags github-upload
   * @name DeleteOrganization
   * @summary Xoá một Organization cùng toàn bộ Repository con khỏi hệ thống
   * @request DELETE:/v1/github/orgs/{org}
   * @secure
   */
  deleteOrganization = (
    { org }: DeleteOrganizationParams,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubDeleteOrganizationResponse, any>({
      path: `/v1/github/orgs/${org}`,
      method: "DELETE",
      secure: true,
      ...params,
    });
  /**
   * @description Xoá duy nhất repository chỉ định và các bản ghi pending domain deploy liên quan trong hệ thống nội bộ, giữ nguyên organization cha và các repository khác. (Yêu cầu SUPER_ADMIN).
   *
   * @tags github-upload
   * @name DeleteRepository
   * @summary Xoá một Repository riêng lẻ khỏi hệ thống
   * @request DELETE:/v1/github/orgs/{org}/repos/{repo}
   * @secure
   */
  deleteRepository = (
    { org, repo }: DeleteRepositoryParams,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubDeleteRepositoryResponse, any>({
      path: `/v1/github/orgs/${org}/repos/${repo}`,
      method: "DELETE",
      secure: true,
      ...params,
    });
  /**
   * @description Xoá một root domain khỏi bảng github_upload.root_domains.
   *
   * @tags github-upload
   * @name DeleteRootDomain
   * @summary Xoá root domain theo ID
   * @request DELETE:/v1/github/root-domains/{id}
   */
  deleteRootDomain = (
    { id }: DeleteRootDomainParams,
    params: RequestParams = {},
  ) =>
    this.http.request<unknown, any>({
      path: `/v1/github/root-domains/${id}`,
      method: "DELETE",
      ...params,
    });
  /**
   * @description Xoá một GitHub token khỏi bảng github_upload.tokens theo ID. Yêu cầu quyền SUPER_ADMIN.
   *
   * @tags github-upload
   * @name DeleteToken
   * @summary Xoá GitHub token
   * @request DELETE:/v1/github/tokens/{id}
   * @secure
   */
  deleteToken = ({ id }: DeleteTokenParams, params: RequestParams = {}) =>
    this.http.request<unknown, any>({
      path: `/v1/github/tokens/${id}`,
      method: "DELETE",
      secure: true,
      ...params,
    });
  /**
   * @description Tải video từ Viet69 (truyền 'video', 'googleVideoUrl' hoặc 'hlsVideoUrl'). Tự động ưu tiên Google Blogger và fallback sang HLS m3u8 (tải song song segment và đóng gói MP4) hoặc Direct, hỗ trợ 'itag', 'threads' và HTTP Range.
   *
   * @tags viet69
   * @name DownloadVideo
   * @summary Tải video trực tiếp dạng MP4 (hỗ trợ Google Blogger, HLS m3u8 và Direct)
   * @request GET:/v1/viet69/download
   */
  downloadVideo = (
    query: DownloadVideoParams = {},
    params: RequestParams = {},
  ) =>
    this.http.request<StreamingResponseBody, any>({
      path: `/v1/viet69/download`,
      method: "GET",
      query: query,
      ...params,
    });
  /**
   * @description Kiểm tra nhanh video có tồn tại theo id hay không. Trả về 404 nếu không tìm thấy.
   *
   * @tags X-video manage
   * @name ExistsById
   * @summary Kiểm tra tồn tại video (HEAD)
   * @request HEAD:/v1/api/video_sex_remote_gitlab_db/{id}
   */
  existsById = ({ id }: ExistsByIdParams, params: RequestParams = {}) =>
    this.http.request<string, any>({
      path: `/v1/api/video_sex_remote_gitlab_db/${id}`,
      method: "HEAD",
      ...params,
    });
  /**
   * @description Trả về thông tin video theo id, có thể lọc theo requireVideoType và bật/tắt truy vấn sub video.
   *
   * @tags X-video manage
   * @name FindById
   * @summary Lấy chi tiết video theo id
   * @request GET:/v1/api/video_sex_remote_gitlab_db/{id}
   */
  findById = ({ id, ...query }: FindByIdParams, params: RequestParams = {}) =>
    this.http.request<VideoSexRemoteGitlabServiceModel, any>({
      path: `/v1/api/video_sex_remote_gitlab_db/${id}`,
      method: "GET",
      query: query,
      ...params,
    });
  /**
   * @description Trả về các URL phát video đã giải mã cho một video cụ thể.
   *
   * @tags X-video manage
   * @name FindById1
   * @summary Lấy danh sách URL theo video id
   * @request GET:/v1/api/videos/urls/{id}
   */
  findById1 = ({ id }: FindById1Params, params: RequestParams = {}) =>
    this.http.request<VideoUrlDecodeModel[], any>({
      path: `/v1/api/videos/urls/${id}`,
      method: "GET",
      ...params,
    });
  /**
   * @description Trả về các video chưa có bản ghi URL cho type chỉ định, hỗ trợ phân trang.
   *
   * @tags X-video manage
   * @name FindNotHaveType
   * @summary Lấy danh sách video chưa có URL theo type
   * @request GET:/v1/api/videos/urls/types/{type}/NotHave
   */
  findNotHaveType = (
    { type, ...query }: FindNotHaveTypeParams,
    params: RequestParams = {},
  ) =>
    this.http.request<PageVideoUrlDecodeWithIdModel, any>({
      path: `/v1/api/videos/urls/types/${type}/NotHave`,
      method: "GET",
      query: query,
      ...params,
    });
  /**
   * @description Trả về 1 phần tử video ngẫu nhiên (Page) có thể lọc theo loại video.
   *
   * @tags X-video manage
   * @name FindRandom
   * @summary Lấy ngẫu nhiên 1 video
   * @request GET:/v1/api/video_sex_remote_gitlab_db/random
   */
  findRandom = (query: FindRandomParams = {}, params: RequestParams = {}) =>
    this.http.request<PageVideoSexRemoteGitlabServiceModel, any>({
      path: `/v1/api/video_sex_remote_gitlab_db/random`,
      method: "GET",
      query: query,
      ...params,
    });
  /**
   * @description Trả về các video URL theo loại (type), hỗ trợ phân trang.
   *
   * @tags X-video manage
   * @name FindType
   * @summary Lấy danh sách URL theo type
   * @request GET:/v1/api/videos/urls/types/{type}
   */
  findType = ({ type, ...query }: FindTypeParams, params: RequestParams = {}) =>
    this.http.request<PageVideoUrlDecodeWithIdModel, any>({
      path: `/v1/api/videos/urls/types/${type}`,
      method: "GET",
      query: query,
      ...params,
    });
  /**
   * @description Gọi GitHub API /user/orgs bằng token tương ứng với ID để trả về danh sách organizations có thể truy cập kèm trạng thái đã import hay chưa. Yêu cầu quyền SUPER_ADMIN.
   *
   * @tags github-upload
   * @name GetAccessibleOrganizations
   * @summary Lấy danh sách GitHub organizations mà token có quyền truy cập
   * @request GET:/v1/github/tokens/{id}/organizations
   * @secure
   */
  getAccessibleOrganizations = (
    { id }: GetAccessibleOrganizationsParams,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubAccessibleOrgResponse[], any>({
      path: `/v1/github/tokens/${id}/organizations`,
      method: "GET",
      secure: true,
      ...params,
    });
  /**
   * @description Truy vấn thông tin tài khoản và toàn bộ danh sách role theo từng service mà tài khoản sở hữu.
   *
   * @tags account
   * @name GetAccountById
   * @summary Lấy thông tin chi tiết tài khoản theo ID
   * @request GET:/v1/account/{id}
   * @secure
   */
  getAccountById = ({ id }: GetAccountByIdParams, params: RequestParams = {}) =>
    this.http.request<AccountResponse, any>({
      path: `/v1/account/${id}`,
      method: "GET",
      secure: true,
      ...params,
    });
  /**
   * @description Truy vấn danh sách tất cả tài khoản cùng toàn bộ role theo từng service (chỉ dành cho Super Admin).
   *
   * @tags account
   * @name GetAllAccounts
   * @summary Lấy danh sách toàn bộ tài khoản
   * @request GET:/v1/account
   * @secure
   */
  getAllAccounts = (params: RequestParams = {}) =>
    this.http.request<AccountResponse[], any>({
      path: `/v1/account`,
      method: "GET",
      secure: true,
      ...params,
    });
  /**
   * @description Truy vấn danh sách toàn bộ organization được lưu trong cơ sở dữ liệu thông qua OrganizationRepo. Hỗ trợ cờ includeRepoCount để trả về thêm tổng số repository của từng organization trong bảng repositories.
   *
   * @tags github-upload
   * @name GetAllOrganizations
   * @summary Lấy danh sách tất cả các Organization
   * @request GET:/v1/github/orgs
   */
  getAllOrganizations = (
    query: GetAllOrganizationsParams = {},
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubOrganizationResponse[], any>({
      path: `/v1/github/orgs`,
      method: "GET",
      query: query,
      ...params,
    });
  /**
   * @description Truy vấn danh sách các root domain dùng để cấu hình CNAME cho GitHub Pages từ bảng github_upload.root_domains.
   *
   * @tags github-upload
   * @name GetAllRootDomains
   * @summary Lấy danh sách root domain
   * @request GET:/v1/github/root-domains
   */
  getAllRootDomains = (params: RequestParams = {}) =>
    this.http.request<RootDomainEntity[], any>({
      path: `/v1/github/root-domains`,
      method: "GET",
      ...params,
    });
  /**
   * @description Truy vấn danh sách các GitHub token trong bảng github_upload.tokens (có thể lọc riêng super token). Yêu cầu quyền SUPER_ADMIN.
   *
   * @tags github-upload
   * @name GetAllTokens
   * @summary Lấy danh sách GitHub tokens
   * @request GET:/v1/github/tokens
   * @secure
   */
  getAllTokens = (query: GetAllTokensParams = {}, params: RequestParams = {}) =>
    this.http.request<GitHubTokenResponse[], any>({
      path: `/v1/github/tokens`,
      method: "GET",
      query: query,
      secure: true,
      ...params,
    });
  /**
   * @description Trả về danh sách phân trang các video bị lỗi gần đây sắp xếp theo retryAfter tăng dần, kèm số lần thất bại liên tiếp, phân loại lỗi và thông báo lỗi gần nhất.
   *
   * @tags X-video manage
   * @name GetBackfillCooldowns
   * @summary Xem danh sách video đang trong thời gian chờ thử lại của job backfill
   * @request GET:/v1/api/viet69/backfill/cooldowns
   */
  getBackfillCooldowns = (
    query: GetBackfillCooldownsParams = {},
    params: RequestParams = {},
  ) =>
    this.http.request<Viet69BackfillCooldownResponse, any>({
      path: `/v1/api/viet69/backfill/cooldowns`,
      method: "GET",
      query: query,
      ...params,
    });
  /**
   * @description Trả về cấu hình bật/tắt, backend lưu cooldown, số lượng video còn thiếu HUB_SERVER_M3U8_CUSTOM_DOMAIN theo 3 nhóm nguồn (GOOGLE, chỉ HUB_SERVER, chỉ danh mục), số lượng đang cooldown, mốc thử lại sớm nhất, kết quả lượt chạy gần nhất và bộ đếm tích lũy.
   *
   * @tags X-video manage
   * @name GetBackfillStatus
   * @summary Xem trạng thái tổng quan job bổ sung HUB_SERVER_M3U8_CUSTOM_DOMAIN
   * @request GET:/v1/api/viet69/backfill/status
   */
  getBackfillStatus = (params: RequestParams = {}) =>
    this.http.request<Viet69BackfillStatusResponse, any>({
      path: `/v1/api/viet69/backfill/status`,
      method: "GET",
      ...params,
    });
  /**
   * @description Trả về tổng số commit hiện có và latest commit SHA trên branch cấu hình của từng repository (hoặc 1 repository cụ thể nếu truyền param).
   *
   * @tags github-upload
   * @name GetCommitsSummary
   * @summary Lấy số lượng commit hiện tại của các repository
   * @request GET:/v1/github/commits/summary
   */
  getCommitsSummary = (
    query: GetCommitsSummaryParams = {},
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubRepoCommitSummaryResponse[], any>({
      path: `/v1/github/commits/summary`,
      method: "GET",
      query: query,
      ...params,
    });
  /**
   * @description Trả về các slug vừa import thất bại kèm thời điểm hết cooldown, số giây còn lại và thông báo lỗi gần nhất.
   *
   * @tags X-video manage
   * @name GetCooldowns
   * @summary Xem danh sách slug đang trong thời gian chờ cooldown do import lỗi
   * @request GET:/v1/api/viet69/page-crawl/cooldowns
   */
  getCooldowns = (params: RequestParams = {}) =>
    this.http.request<Viet69ImportCooldownResponse, any>({
      path: `/v1/api/viet69/page-crawl/cooldowns`,
      method: "GET",
      ...params,
    });
  /**
   * @description Truy xuất metadata của file trên repository (SHA, kích thước, download URL) bằng đường dẫn file đầy đủ.
   *
   * @tags github-upload
   * @name GetFileMetadata
   * @summary Lấy thông tin và SHA file trên GitHub
   * @request GET:/v1/github/contents/{path}
   */
  getFileMetadata = (
    { path, ...query }: GetFileMetadataParams,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubFileContentResponse, any>({
      path: `/v1/github/contents/${path}`,
      method: "GET",
      query: query,
      ...params,
    });
  /**
   * @description Trả về nội dung pg_backup_last.sql.gz.manifest.json gồm tổng dung lượng, số part, SHA-256 và danh sách chunk.
   *
   * @tags postgres-backup
   * @name GetLatestBackupManifest
   * @summary Xem thông tin manifest bản backup PostgreSQL mới nhất trên GitHub
   * @request GET:/v1/github/backup/postgres/manifest
   */
  getLatestBackupManifest = (
    query: GetLatestBackupManifestParams = {},
    params: RequestParams = {},
  ) =>
    this.http.request<PostgresBackupManifest, any>({
      path: `/v1/github/backup/postgres/manifest`,
      method: "GET",
      query: query,
      ...params,
    });
  /**
   * @description Truy vấn thông tin chi tiết của organization theo tên org (mã định danh) từ OrganizationRepo.
   *
   * @tags github-upload
   * @name GetOrganization
   * @summary Lấy thông tin chi tiết một Organization
   * @request GET:/v1/github/orgs/{org}
   */
  getOrganization = (
    { org }: GetOrganizationParams,
    params: RequestParams = {},
  ) =>
    this.http.request<OrganizationEntity, any>({
      path: `/v1/github/orgs/${org}`,
      method: "GET",
      ...params,
    });
  /**
   * @description Xem trước (peek, không pop khỏi queue) danh sách slug đang chờ xử lý theo thứ tự FIFO với phân trang offset/limit.
   *
   * @tags X-video manage
   * @name GetQueue
   * @summary Xem danh sách slug video đang chờ trong queue import
   * @request GET:/v1/api/viet69/page-crawl/queue
   */
  getQueue = (query: GetQueueParams = {}, params: RequestParams = {}) =>
    this.http.request<Viet69ImportQueueResponse, any>({
      path: `/v1/api/viet69/page-crawl/queue`,
      method: "GET",
      query: query,
      ...params,
    });
  /**
   * @description Trả về danh sách các repository (dạng owner/repo) được cấu hình sẵn trong hệ thống.
   *
   * @tags github-upload
   * @name GetRepositories
   * @summary Lấy danh sách các repository đã cấu hình
   * @request GET:/v1/github/repositories
   */
  getRepositories = (params: RequestParams = {}) =>
    this.http.request<string[], any>({
      path: `/v1/github/repositories`,
      method: "GET",
      ...params,
    });
  /**
   * @description Truy vấn danh sách tất cả các repository thuộc một organization từ database thông qua RepositoryRepo.
   *
   * @tags github-upload
   * @name GetRepositoriesByOrg
   * @summary Lấy danh sách các repository của Organization trong database
   * @request GET:/v1/github/orgs/{org}/repos
   */
  getRepositoriesByOrg = (
    { org }: GetRepositoriesByOrgParams,
    params: RequestParams = {},
  ) =>
    this.http.request<RepositoryEntity[], any>({
      path: `/v1/github/orgs/${org}/repos`,
      method: "GET",
      ...params,
    });
  /**
   * @description Truy vấn trực tiếp trong PostgreSQL các repository có domain NULL hoặc rỗng (tùy chọn lọc theo org), sắp xếp mới nhất trước để tránh tải toàn bộ danh sách hàng chục nghìn repo.
   *
   * @tags github-upload
   * @name GetRepositoriesWithoutDomain
   * @summary Lấy danh sách repository chưa cấu hình domain CDN
   * @request GET:/v1/github/repositories/without-domain
   */
  getRepositoriesWithoutDomain = (
    query: GetRepositoriesWithoutDomainParams = {},
    params: RequestParams = {},
  ) =>
    this.http.request<RepositoryEntity[], any>({
      path: `/v1/github/repositories/without-domain`,
      method: "GET",
      query: query,
      ...params,
    });
  /**
   * @description Trả về tổng số repository, số đã cấu hình và số chưa cấu hình domain CDN bằng truy vấn SQL COUNT nhẹ (tùy chọn lọc theo org).
   *
   * @tags github-upload
   * @name GetRepositoryDomainStats
   * @summary Thống kê số lượng repository theo trạng thái cấu hình domain CDN
   * @request GET:/v1/github/repositories/stats
   */
  getRepositoryDomainStats = (
    query: GetRepositoryDomainStatsParams = {},
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubRepoDomainStatsResponse, any>({
      path: `/v1/github/repositories/stats`,
      method: "GET",
      query: query,
      ...params,
    });
  /**
   * @description Truyền query param serviceCode (ví dụ: VIDEOS_MANAGE) để lấy danh sách role của riêng service đó, hoặc bỏ trống để lấy toàn bộ.
   *
   * @tags account
   * @name GetServiceRolesCatalog
   * @summary Lấy danh sách role theo service hoặc toàn bộ hệ thống
   * @request GET:/v1/account/roles
   */
  getServiceRolesCatalog = (
    query: GetServiceRolesCatalogParams = {},
    params: RequestParams = {},
  ) =>
    this.http.request<ServiceRolesCatalogResponse, any>({
      path: `/v1/account/roles`,
      method: "GET",
      query: query,
      ...params,
    });
  /**
   * @description Kiểm tra slug (hoặc URL đầy đủ) đã tồn tại trong DB chưa, đã có HUB_SERVER_M3U8_CUSTOM_DOMAIN chưa, đang nằm trong queue chờ, đang được import hay đang ở trạng thái cooldown lỗi.
   *
   * @tags X-video manage
   * @name GetSlugStatus
   * @summary Kiểm tra trạng thái chi tiết của một slug Viet69
   * @request GET:/v1/api/viet69/page-crawl/slug-status
   */
  getSlugStatus = (query: GetSlugStatusParams, params: RequestParams = {}) =>
    this.http.request<Viet69SlugStatusResponse, any>({
      path: `/v1/api/viet69/page-crawl/slug-status`,
      method: "GET",
      query: query,
      ...params,
    });
  /**
   * @description Trả về trang N kế tiếp, kích thước queue, số slug đang cooldown, cấu hình job, trạng thái đang chạy/lần chạy gần nhất và tổng bộ đếm của cả crawl job lẫn import job.
   *
   * @tags X-video manage
   * @name GetStatus
   * @summary Xem trạng thái tổng quan job crawl trang và queue import Viet69
   * @request GET:/v1/api/viet69/page-crawl/status
   */
  getStatus = (params: RequestParams = {}) =>
    this.http.request<Viet69PageCrawlStatusResponse, any>({
      path: `/v1/api/viet69/page-crawl/status`,
      method: "GET",
      ...params,
    });
  /**
   * @description Truy vấn thông tin chi tiết của một token và thông tin account sở hữu theo ID ngẫu nhiên (UUID). Yêu cầu quyền SUPER_ADMIN.
   *
   * @tags github-upload
   * @name GetToken
   * @summary Lấy chi tiết GitHub token
   * @request GET:/v1/github/tokens/{id}
   * @secure
   */
  getToken = ({ id }: GetTokenParams, params: RequestParams = {}) =>
    this.http.request<GitHubTokenResponse, any>({
      path: `/v1/github/tokens/${id}`,
      method: "GET",
      secure: true,
      ...params,
    });
  /**
   * @description Gọi GitHub API GET /rate_limit (không trừ quota) để lấy số lượt gọi còn lại, đã dùng, giới hạn tối đa và thời điểm reset của core (theo giờ), graphql (theo giờ), search và code_search (theo phút). Yêu cầu quyền SUPER_ADMIN.
   *
   * @tags github-upload
   * @name GetTokenRateLimit
   * @summary Kiểm tra số lượt gọi GitHub API còn lại (rate limit) của token
   * @request GET:/v1/github/tokens/{id}/rate-limit
   * @secure
   */
  getTokenRateLimit = (
    { id }: GetTokenRateLimitParams,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubTokenRateLimitResponse, any>({
      path: `/v1/github/tokens/${id}/rate-limit`,
      method: "GET",
      secure: true,
      ...params,
    });
  /**
   * @description Truyền vào URL hoặc slug video Viet69 để lấy title, mô tả, ảnh thumbnail, danh sách tag và tất cả nguồn phát (Google Blogger, HLS m3u8, Direct) cùng danh sách luồng tải.
   *
   * @tags viet69
   * @name GetVideoInfo
   * @summary Lấy thông tin chi tiết video
   * @request GET:/v1/viet69/video
   */
  getVideoInfo = (query: GetVideoInfoParams, params: RequestParams = {}) =>
    this.http.request<Viet69VideoInfoResponse, any>({
      path: `/v1/viet69/video`,
      method: "GET",
      query: query,
      ...params,
    });
  /**
   * @description Truyền vào số trang (page) để lấy danh sách video trên trang tương ứng của Viet69.
   *
   * @tags viet69
   * @name GetVideosByPage
   * @summary Lấy danh sách video theo trang
   * @request GET:/v1/viet69/page
   */
  getVideosByPage = (
    query: GetVideosByPageParams = {},
    params: RequestParams = {},
  ) =>
    this.http.request<Viet69PageResponse, any>({
      path: `/v1/viet69/page`,
      method: "GET",
      query: query,
      ...params,
    });
  /**
   * @description Kiểm tra tồn tại theo slug. Nếu chưa tồn tại, tải chất lượng cao nhất (song song N luồng), tách thành các file nhỏ HLS fMP4 (init.mp4 + seg_XXXX.m4s + index.m3u8) thuần Java không cần ffmpeg, upload toàn bộ cùng thumbnail vào 1 GitHub repository ngẫu nhiên theo đường dẫn slug trong 1 commit duy nhất và lưu vào hệ thống với type HUB_SERVER_M3U8_CUSTOM_DOMAIN và GOOGLE. Nếu video đã tồn tại nhưng chưa có type HUB_SERVER_M3U8_CUSTOM_DOMAIN, sẽ ưu tiên tải từ URL type GOOGLE; nếu GOOGLE chết sẽ truy cập lại Viet69 để lấy endpoint mới (cập nhật GOOGLE nếu tìm được link GOOGLE mới), tiếp tục fallback sang HUB_SERVER tải m3u8 đóng gói lại thành MP4 nếu Viet69 không khả dụng; nếu video chỉ có HUB_SERVER sẽ tải từ HUB_SERVER rồi fallback Viet69, còn nếu thiếu cả GOOGLE lẫn HUB_SERVER sẽ thử truy xuất trực tiếp từ Viet69 theo slug; nếu link GOOGLE gốc đã chết và không tìm được link GOOGLE mới (kể cả khi đã import thành công qua Viet69 HLS/DIRECT, HUB_SERVER, hoặc thất bại toàn bộ nguồn) sẽ tự động xoá bản ghi GOOGLE chết đó. Khi tải thành công sẽ tách HLS fMP4, upload GitHub, bổ sung type HUB_SERVER_M3U8_CUSTOM_DOMAIN và chỉ tải/cập nhật image_url nếu video chưa có image_url.
   *
   * @tags X-video manage
   * @name ImportFromViet69
   * @summary Import video từ slug Viet69 sang HLS fMP4 (.m3u8) trên GitHub & lưu hệ thống
   * @request POST:/v1/api/viet69/import
   */
  importFromViet69 = (data: Viet69ImportRequest, params: RequestParams = {}) =>
    this.http.request<Viet69ImportResponse, any>({
      path: `/v1/api/viet69/import`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      ...params,
    });
  /**
   * @description Chỉ import các organizations nằm trong danh sách orgs gửi lên và token tương ứng với ID thực sự có quyền truy cập vào bảng github_upload.organizations. Yêu cầu quyền SUPER_ADMIN.
   *
   * @tags github-upload
   * @name ImportSelectedOrganizations
   * @summary Import các GitHub organizations được chọn từ token
   * @request POST:/v1/github/tokens/{id}/organizations/import
   * @secure
   */
  importSelectedOrganizations = (
    { id }: ImportSelectedOrganizationsParams,
    data: GitHubImportOrganizationsRequest,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubImportOrganizationsResponse, any>({
      path: `/v1/github/tokens/${id}/organizations/import`,
      method: "POST",
      body: data,
      secure: true,
      type: ContentType.Json,
      ...params,
    });
  /**
   * @description Đọc danh sách owner_account_usernames của organization, lọc các account có role=admin, tìm token active tương ứng trong bảng github_upload.tokens để mời user (truyền username hoặc targetTokenId) với quyền admin; nếu user đang là member sẽ tự động nâng cấp lên admin. Yêu cầu quyền SUPER_ADMIN.
   *
   * @tags github-upload
   * @name InviteMember
   * @summary Mời hoặc nâng cấp thành viên lên quyền admin trong Organization bằng token của account admin
   * @request POST:/v1/github/orgs/{org}/members/invite
   * @secure
   */
  inviteMember = (
    { org }: InviteMemberParams,
    data: GitHubInviteOrgMemberRequest,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubOrgInviteMemberResponse, any>({
      path: `/v1/github/orgs/${org}/members/invite`,
      method: "POST",
      body: data,
      secure: true,
      type: ContentType.Json,
      ...params,
    });
  /**
   * @description Dùng token quản trị org (theo ID) gọi GitHub API PUT /orgs/{org}/memberships/{username} với role=admin để gửi lời mời quyền admin cho user (hoặc nâng cấp sang admin nếu đang là member). Yêu cầu quyền SUPER_ADMIN.
   *
   * @tags github-upload
   * @name InviteMemberToOrg
   * @summary Mời hoặc nâng cấp một user trong GitHub Organization lên quyền admin
   * @request POST:/v1/github/tokens/{id}/organizations/{org}/invitations
   * @secure
   */
  inviteMemberToOrg = (
    { id, org }: InviteMemberToOrgParams,
    data: GitHubInviteOrgMemberRequest,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubOrgInviteMemberResponse, any>({
      path: `/v1/github/tokens/${id}/organizations/${org}/invitations`,
      method: "POST",
      body: data,
      secure: true,
      type: ContentType.Json,
      ...params,
    });
  /**
   * @description Ưu tiên tìm token admin active khác của organization (trong owner_account_usernames) để xoá thành viên/huỷ lời mời qua DELETE /orgs/{org}/memberships/{username}; nếu không có token admin khác và chính token đích đang là admin của org thì tự rời bằng chính token đó. Tự động đồng bộ lại danh sách thành viên của org sau khi hoàn tất. Yêu cầu quyền SUPER_ADMIN.
   *
   * @tags github-upload
   * @name LeaveOrganization
   * @summary Rời khỏi một GitHub Organization cho token đích
   * @request POST:/v1/github/tokens/{id}/organizations/{org}/leave
   * @secure
   */
  leaveOrganization = (
    { id, org }: LeaveOrganizationParams,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubOrgLeaveResponse, any>({
      path: `/v1/github/tokens/${id}/organizations/${org}/leave`,
      method: "POST",
      secure: true,
      ...params,
    });
  /**
   * @description Gọi GitHub API /user/memberships/orgs bằng token tương ứng với ID để lấy danh sách lời mời tham gia organization (mặc định state=pending; hỗ trợ pending, active, all). Yêu cầu quyền SUPER_ADMIN.
   *
   * @tags github-upload
   * @name ListOrgInvitations
   * @summary Lấy danh sách yêu cầu/lời mời thêm vào GitHub Organization của user
   * @request GET:/v1/github/tokens/{id}/org-invitations
   * @secure
   */
  listOrgInvitations = (
    { id, ...query }: ListOrgInvitationsParams,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubOrgInvitationResponse[], any>({
      path: `/v1/github/tokens/${id}/org-invitations`,
      method: "GET",
      query: query,
      secure: true,
      ...params,
    });
  /**
   * @description Trả về toàn bộ các bản ghi trong bảng github_upload.pending_domain_deploys đang chờ domain_url truy cập được.
   *
   * @tags github-upload
   * @name ListPending
   * @summary Lấy danh sách các file đang chờ deploy lên domain_url
   * @request GET:/v1/github/pending-deploys
   */
  listPending = (params: RequestParams = {}) =>
    this.http.request<PendingDomainDeployResponse[], any>({
      path: `/v1/github/pending-deploys`,
      method: "GET",
      ...params,
    });
  /**
   * @description Xác thực tài khoản bằng username/email + password. Nếu truyền serviceCode, token sẽ tự động resolve role của service đó (nếu là SuperAdmin sẽ luôn có quyền tối cao SUPER_ADMIN).
   *
   * @tags account
   * @name Login
   * @summary Đăng nhập tài khoản đa hệ thống
   * @request POST:/v1/account/login
   */
  login = (data: LoginRequest, params: RequestParams = {}) =>
    this.http.request<AuthResponse, any>({
      path: `/v1/account/login`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      ...params,
    });
  /**
   * @description Trả về danh sách video mới theo phân trang, hỗ trợ lọc requireVideoType.
   *
   * @tags X-video manage
   * @name NewVideo
   * @summary Lấy danh sách video mới
   * @request GET:/v1/api/video_sex_remote_gitlab_db
   */
  newVideo = (query: NewVideoParams = {}, params: RequestParams = {}) =>
    this.http.request<PageVideoSexRemoteGitlabServiceModel, any>({
      path: `/v1/api/video_sex_remote_gitlab_db`,
      method: "GET",
      query: query,
      ...params,
    });
  /**
   * @description Pull danh sách thành viên (accountUsername và role: admin/member) của organization từ GitHub API và lưu vào cột owner_account_usernames của bảng github_upload.organizations. Yêu cầu quyền SUPER_ADMIN.
   *
   * @tags github-upload
   * @name PullOrgAccounts
   * @summary Pull danh sách account và role của Organization từ GitHub
   * @request POST:/v1/github/orgs/{org}/owners/pull
   * @secure
   */
  pullOrgAccounts = (
    { org, ...query }: PullOrgAccountsParams,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubOrgOwnersSyncResponse, any>({
      path: `/v1/github/orgs/${org}/owners/pull`,
      method: "POST",
      query: query,
      secure: true,
      ...params,
    });
  /**
   * @description Duyệt toàn bộ repository thuộc Organization trong database, đọc domain đang cấu hình trên GitHub (GitHub Pages / file CNAME) và đồng bộ lại vào database nếu có sự khác biệt.
   *
   * @tags github-upload
   * @name PullOrgRepoDomains
   * @summary Pull lại cấu hình domain từ GitHub cho toàn bộ repository của Organization
   * @request POST:/v1/github/orgs/{org}/repos/domain/pull
   */
  pullOrgRepoDomains = (
    { org }: PullOrgRepoDomainsParams,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubPullRepoDomainResponse[], any>({
      path: `/v1/github/orgs/${org}/repos/domain/pull`,
      method: "POST",
      ...params,
    });
  /**
   * @description Đọc domain đang cấu hình trên GitHub (ưu tiên GitHub Pages CNAME, fallback sang file CNAME trên branch cấu hình) và đồng bộ lại vào database nếu khác với dữ liệu hiện tại.
   *
   * @tags github-upload
   * @name PullRepoDomain
   * @summary Pull lại cấu hình domain từ GitHub cho một repository
   * @request POST:/v1/github/orgs/{org}/repos/{repo}/domain/pull
   */
  pullRepoDomain = (
    { org, repo }: PullRepoDomainParams,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubPullRepoDomainResponse, any>({
      path: `/v1/github/orgs/${org}/repos/${repo}/domain/pull`,
      method: "POST",
      ...params,
    });
  /**
   * @description Tạo tài khoản dùng chung cho toàn bộ hệ sinh thái (web, mobile app). Có thể truyền serviceCode để tự động gắn quyền USER ban đầu.
   *
   * @tags account
   * @name Register
   * @summary Đăng ký tài khoản mới
   * @request POST:/v1/account/register
   */
  register = (data: RegisterRequest, params: RequestParams = {}) =>
    this.http.request<AuthResponse, any>({
      path: `/v1/account/register`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      ...params,
    });
  /**
   * @description Đọc danh sách owner_account_usernames của organization, lọc các account có role=admin, tìm token active tương ứng trong bảng github_upload.tokens để xoá thành viên hoặc hủy lời mời đang chờ qua DELETE /orgs/{org}/memberships/{username}. Yêu cầu quyền SUPER_ADMIN.
   *
   * @tags github-upload
   * @name RemoveMember
   * @summary Xoá thành viên khỏi Organization bằng token của account admin
   * @request DELETE:/v1/github/orgs/{org}/members/{username}
   * @secure
   */
  removeMember = (
    { org, username }: RemoveMemberParams,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubOrgRemoveMemberResponse, any>({
      path: `/v1/github/orgs/${org}/members/${username}`,
      method: "DELETE",
      secure: true,
      ...params,
    });
  /**
   * @description Gỡ bỏ phân quyền của tài khoản trên một dịch vụ xác định.
   *
   * @tags account
   * @name RemoveServiceRole
   * @summary Xóa vai trò của tài khoản trên dịch vụ cụ thể
   * @request DELETE:/v1/account/{id}/roles/{serviceCode}
   * @secure
   */
  removeServiceRole = (
    { id, serviceCode }: RemoveServiceRoleParams,
    params: RequestParams = {},
  ) =>
    this.http.request<AccountResponse, any>({
      path: `/v1/account/${id}/roles/${serviceCode}`,
      method: "DELETE",
      secure: true,
      ...params,
    });
  /**
   * @description Tra cứu 1 lần trong DB cho nhiều domain_url, tự động fallback sang download_url nếu đang chờ deploy.
   *
   * @tags github-upload
   * @name ResolveBatch
   * @summary Resolve hàng loạt link truy cập thực tế cho danh sách domain_url
   * @request POST:/v1/github/pending-deploys/resolve-batch
   */
  resolveBatch = (
    data: PendingDomainBatchResolveRequest,
    params: RequestParams = {},
  ) =>
    this.http.request<PendingDomainUrlResolveResponse[], any>({
      path: `/v1/github/pending-deploys/resolve-batch`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      ...params,
    });
  /**
   * @description Nếu domain_url vẫn còn trong bảng pending (chưa deploy xong), trả về effective_url là download_url; nếu đã deploy xong thì trả về domain_url.
   *
   * @tags github-upload
   * @name ResolveUrl
   * @summary Resolve link truy cập thực tế cho 1 domain_url
   * @request GET:/v1/github/pending-deploys/resolve
   */
  resolveUrl = (query: ResolveUrlParams, params: RequestParams = {}) =>
    this.http.request<PendingDomainUrlResolveResponse, any>({
      path: `/v1/github/pending-deploys/resolve`,
      method: "GET",
      query: query,
      ...params,
    });
  /**
   * @description Cho phép user chọn ACCEPT (đồng ý qua PATCH /user/memberships/orgs/{org} với state=active) hoặc DECLINE (từ chối/hủy lời mời qua DELETE /orgs/{org}/memberships/{username}). Yêu cầu quyền SUPER_ADMIN.
   *
   * @tags github-upload
   * @name RespondToOrgInvitation
   * @summary Đồng ý hoặc từ chối yêu cầu thêm vào GitHub Organization
   * @request POST:/v1/github/tokens/{id}/org-invitations/{org}/respond
   * @secure
   */
  respondToOrgInvitation = (
    { id, org }: RespondToOrgInvitationParams,
    data: GitHubOrgInvitationActionRequest,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubOrgInvitationActionResponse, any>({
      path: `/v1/github/tokens/${id}/org-invitations/${org}/respond`,
      method: "POST",
      body: data,
      secure: true,
      type: ContentType.Json,
      ...params,
    });
  /**
   * @description Tải toàn bộ các phần chunk (hoặc file đơn cũ pg_backup_last.sql.gz), kiểm tra checksum SHA-256, ghép lại và phục hồi vào PostgreSQL.
   *
   * @tags postgres-backup
   * @name RestoreFromBackup
   * @summary Phục hồi PostgreSQL từ bản backup mới nhất trên GitHub
   * @request POST:/v1/github/backup/postgres/restore
   */
  restoreFromBackup = (
    data: PostgresRestoreRequest,
    params: RequestParams = {},
  ) =>
    this.http.request<PostgresRestoreResult, any>({
      path: `/v1/github/backup/postgres/restore`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      ...params,
    });
  /**
   * @description Lưu một bản ghi `video_url` vào bảng `video_sex_remote_gitlab_db_video_url`.
   *
   * @tags X-video manage
   * @name Save
   * @summary Lưu URL video
   * @request POST:/v1/api/video_sex_remote_gitlab_db_video_url
   */
  save = (data: VideoUrlSaveRequest, params: RequestParams = {}) =>
    this.http.request<string, any>({
      path: `/v1/api/video_sex_remote_gitlab_db_video_url`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      ...params,
    });
  /**
   * @description Thu gọn toàn bộ lịch sử commit về đúng 2 commit (Commit #1: Root 404.html; Commit #2: Squashed state commit chứa toàn bộ 100% dữ liệu file hiện tại). Đảm bảo không mất bất kỳ file nào. (Yêu cầu đăng nhập quyền SUPER_ADMIN).
   *
   * @tags github-upload
   * @name SquashCommits
   * @summary Gộp toàn bộ commit của repository về đúng 2 commit duy nhất
   * @request POST:/v1/github/commits/squash
   * @secure
   */
  squashCommits = (
    query: SquashCommitsParams = {},
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubSquashCommitsResponse, any>({
      path: `/v1/github/commits/squash`,
      method: "POST",
      query: query,
      secure: true,
      ...params,
    });
  /**
   * @description Gọi GitHub API /user bằng token tương ứng với ID để cập nhật lại thông tin account (id, username, name, email, type). Yêu cầu quyền SUPER_ADMIN.
   *
   * @tags github-upload
   * @name SyncAccountInfo
   * @summary Đồng bộ lại thông tin GitHub account cho token
   * @request POST:/v1/github/tokens/{id}/sync-account
   * @secure
   */
  syncAccountInfo = (
    { id }: SyncAccountInfoParams,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubTokenResponse, any>({
      path: `/v1/github/tokens/${id}/sync-account`,
      method: "POST",
      secure: true,
      ...params,
    });
  /**
   * @description Tạo bản sao lưu gộp các schema PostgreSQL thành pg_backup_last.sql.gz, tự động chia nhỏ thành nhiều part kèm manifest.json và upload nguyên tử (1 commit) lên GitHub.
   *
   * @tags postgres-backup
   * @name TriggerBackupNow
   * @summary Kích hoạt sao lưu PostgreSQL (pg_backup_last.sql.gz) chia nhỏ theo chunk lên GitHub
   * @request POST:/v1/github/backup/postgres
   */
  triggerBackupNow = (params: RequestParams = {}) =>
    this.http.request<PostgresBackupResult, any>({
      path: `/v1/github/backup/postgres`,
      method: "POST",
      ...params,
    });
  /**
   * @description Chạy kiểm tra HTTP tới các domain_url trong bảng pending và xoá các row đã truy cập thành công.
   *
   * @tags github-upload
   * @name TriggerDeployCheck
   * @summary Kích hoạt kiểm tra ngay các domain_url đang chờ deploy
   * @request POST:/v1/github/pending-deploys/check
   */
  triggerDeployCheck = (params: RequestParams = {}) =>
    this.http.request<PendingDomainDeployCheckResult, any>({
      path: `/v1/github/pending-deploys/check`,
      method: "POST",
      ...params,
    });
  /**
   * @description Cập nhật thông tin category dựa trên payload truyền vào.
   *
   * @tags X-video manage
   * @name Update
   * @summary Cập nhật category
   * @request PATCH:/v1/api/category
   */
  update = (data: CategoryUpsertRequest, params: RequestParams = {}) =>
    this.http.request<boolean, any>({
      path: `/v1/api/category`,
      method: "PATCH",
      body: data,
      type: ContentType.Json,
      ...params,
    });
  /**
   * @description Cập nhật trường `imageUrl` cho video theo `id`.
   *
   * @tags X-video manage
   * @name UpdateImageUrl
   * @summary Cập nhật image URL của video
   * @request PATCH:/v1/api/video_sex_remote_gitlab_db/image_url
   */
  updateImageUrl = (
    data: UpdateVideoImageUrlRequest,
    params: RequestParams = {},
  ) =>
    this.http.request<UpdateVideoImageUrlResponse, any>({
      path: `/v1/api/video_sex_remote_gitlab_db/image_url`,
      method: "PATCH",
      body: data,
      type: ContentType.Json,
      ...params,
    });
  /**
   * @description Cập nhật cờ isSuperToken và trạng thái kích hoạt isActive của token theo ID. Yêu cầu quyền SUPER_ADMIN.
   *
   * @tags github-upload
   * @name UpdateToken
   * @summary Cập nhật thông tin GitHub token
   * @request PUT:/v1/github/tokens/{id}
   * @secure
   */
  updateToken = (
    { id }: UpdateTokenParams,
    data: GitHubTokenUpdateRequest,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubTokenResponse, any>({
      path: `/v1/github/tokens/${id}`,
      method: "PUT",
      body: data,
      secure: true,
      type: ContentType.Json,
      ...params,
    });
  /**
   * @description Tải file lên thư mục GitHub repository bằng multipart/form-data. Nếu không truyền repository sẽ tự động chọn ngẫu nhiên 1 repository từ danh sách cấu hình. Cờ randomFileName cho phép tự động tạo tên file ngẫu nhiên với prefix yyyyMMddHHmmss.
   *
   * @tags github-upload
   * @name UploadFile
   * @summary Upload file nhị phân/văn bản (Multipart)
   * @request POST:/v1/github/upload/file
   */
  uploadFile = (
    query: UploadFileParams = {},
    data: UploadFilePayload,
    params: RequestParams = {},
  ) =>
    this.http.request<GitHubUploadResponse, any>({
      path: `/v1/github/upload/file`,
      method: "POST",
      query: query,
      body: data,
      type: ContentType.FormData,
      ...params,
    });
  /**
   * @description Upsert category theo dữ liệu gửi lên. Nếu đã tồn tại sẽ cập nhật thông tin hiện có.
   *
   * @tags X-video manage
   * @name Upsert
   * @summary Tạo hoặc cập nhật category
   * @request POST:/v1/api/category
   */
  upsert = (data: CategoryUpsertRequest, params: RequestParams = {}) =>
    this.http.request<Record<string, number>, any>({
      path: `/v1/api/category`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      ...params,
    });
  /**
   * @description Trả về video thuộc một category, hỗ trợ page/limit và lọc theo requireVideoType.
   *
   * @tags X-video manage
   * @name VideoByCategory
   * @summary Lấy video theo category
   * @request GET:/v1/api/video_sex_remote_gitlab_db/category/{category}
   */
  videoByCategory = (
    { category, ...query }: VideoByCategoryParams,
    params: RequestParams = {},
  ) =>
    this.http.request<PageVideoSexRemoteGitlabServiceModel, any>({
      path: `/v1/api/video_sex_remote_gitlab_db/category/${category}`,
      method: "GET",
      query: query,
      ...params,
    });
}
