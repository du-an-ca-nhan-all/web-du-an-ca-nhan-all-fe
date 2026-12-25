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
  NewVideo1Params,
  PageResponseBEListVideoDto,
  SearchParams,
  TagParams,
  VideoInfoDto,
  VideoInfoParams,
  VideoParams,
} from "./data-contracts";
import { HttpClient, RequestParams } from "./http-client";

export class Api<SecurityDataType = unknown> {
  http: HttpClient<SecurityDataType>;

  constructor(http: HttpClient<SecurityDataType>) {
    this.http = http;
  }

  /**
   * @description Trả về danh sách video mới nhất theo trang. Dữ liệu được cache Redis để giảm thời gian phản hồi.
   *
   * @tags Xvideos
   * @name NewVideo1
   * @summary Lấy danh sách video mới
   * @request GET:/api/xvideos/new
   */
  newVideo1 = (query: NewVideo1Params = {}, params: RequestParams = {}) =>
    this.http.request<PageResponseBEListVideoDto, any>({
      path: `/api/xvideos/new`,
      method: "GET",
      query: query,
      ...params,
    });
  /**
   * @description Tìm kiếm video theo từ khóa với tùy chọn sắp xếp và phân trang. Tham số search sẽ được encode trước khi truy vấn nguồn dữ liệu.
   *
   * @tags Xvideos
   * @name Search
   * @summary Tìm kiếm video theo từ khóa
   * @request GET:/api/xvideos/search
   */
  search = (query: SearchParams, params: RequestParams = {}) =>
    this.http.request<PageResponseBEListVideoDto, any>({
      path: `/api/xvideos/search`,
      method: "GET",
      query: query,
      ...params,
    });
  /**
   * @description Trả về danh sách video theo tag cụ thể, hỗ trợ sort và phân trang.
   *
   * @tags Xvideos
   * @name Tag
   * @summary Lấy video theo tag
   * @request GET:/api/xvideos/tag
   */
  tag = (query: TagParams, params: RequestParams = {}) =>
    this.http.request<PageResponseBEListVideoDto, any>({
      path: `/api/xvideos/tag`,
      method: "GET",
      query: query,
      ...params,
    });
  /**
   * @description Trả về đầy đủ thông tin video theo id, bao gồm metadata và danh sách stream/video URL nếu có.
   *
   * @tags Xvideos
   * @name Video
   * @summary Lấy chi tiết video
   * @request GET:/api/xvideos/video
   */
  video = (query: VideoParams, params: RequestParams = {}) =>
    this.http.request<VideoInfoDto, any>({
      path: `/api/xvideos/video`,
      method: "GET",
      query: query,
      ...params,
    });
  /**
   * @description Giống endpoint chi tiết video nhưng loại bỏ danh sách stream URL (videos) để giảm kích thước payload.
   *
   * @tags Xvideos
   * @name VideoInfo
   * @summary Lấy metadata video rút gọn
   * @request GET:/api/xvideos/video_info
   */
  videoInfo = (query: VideoInfoParams, params: RequestParams = {}) =>
    this.http.request<VideoInfoDto, any>({
      path: `/api/xvideos/video_info`,
      method: "GET",
      query: query,
      ...params,
    });
}
