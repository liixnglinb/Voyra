/**
 * 云端能力开关（Cloudflare D1）
 * 账号、user_data、课表、点赞全部由 Pages Functions + D1 提供，
 * 前端只与同源 /auth、/cloud-data、/likes 通信，没有第三方 SDK。
 */
export const USER_TABLE = 'user_data';

/** 运行时缺 D1 绑定时接口会返回 SERVICE_UNAVAILABLE，前端统一按“云端不可用”降级 */
export const CLOUD_READY = true;
