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

import { PageResponseBEListVideoDto, VideoInfoDto } from "./data-contracts";

export namespace Api {
  /**
   * @description Trả về danh sách video mới nhất theo trang. Dữ liệu được cache Redis để giảm thời gian phản hồi.
   * @tags Xvideos
   * @name NewVideo1
   * @summary Lấy danh sách video mới
   * @request GET:/api/xvideos/new
   */
  export namespace NewVideo1 {
    export type RequestParams = {};
    export type RequestQuery = {
      /**
       * @format int32
       * @default 1
       */
      page?: number;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PageResponseBEListVideoDto;
  }

  /**
   * @description Tìm kiếm video theo từ khóa với tùy chọn sắp xếp và phân trang. Tham số search sẽ được encode trước khi truy vấn nguồn dữ liệu.
   * @tags Xvideos
   * @name Search
   * @summary Tìm kiếm video theo từ khóa
   * @request GET:/api/xvideos/search
   */
  export namespace Search {
    export type RequestParams = {};
    export type RequestQuery = {
      /**
       * @format int32
       * @default 1
       */
      page?: number;
      search: string;
      /** @default "relevance" */
      sort?: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PageResponseBEListVideoDto;
  }

  /**
   * @description Trả về danh sách video theo tag cụ thể, hỗ trợ sort và phân trang.
   * @tags Xvideos
   * @name Tag
   * @summary Lấy video theo tag
   * @request GET:/api/xvideos/tag
   */
  export namespace Tag {
    export type RequestParams = {};
    export type RequestQuery = {
      /**
       * @format int32
       * @default 1
       */
      page?: number;
      /** @default "uploaddate" */
      sort?: string;
      tag: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PageResponseBEListVideoDto;
  }

  /**
   * @description Trả về đầy đủ thông tin video theo id, bao gồm metadata và danh sách stream/video URL nếu có.
   * @tags Xvideos
   * @name Video
   * @summary Lấy chi tiết video
   * @request GET:/api/xvideos/video
   */
  export namespace Video {
    export type RequestParams = {};
    export type RequestQuery = {
      id: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = VideoInfoDto;
  }

  /**
   * @description Giống endpoint chi tiết video nhưng loại bỏ danh sách stream URL (videos) để giảm kích thước payload.
   * @tags Xvideos
   * @name VideoInfo
   * @summary Lấy metadata video rút gọn
   * @request GET:/api/xvideos/video_info
   */
  export namespace VideoInfo {
    export type RequestParams = {};
    export type RequestQuery = {
      id: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = VideoInfoDto;
  }
}
