/**
 * 云端能力开关（D1 时代）
 * 数据后端已经从 Bmob 迁到 Cloudflare D1：账号、user_data、课表、点赞都走
 * Pages Functions（/auth、/cloud-data、/likes）。本文件只保留旧的导出名，
 * 避免大面积修改调用点；不再打包 hydrogen-js-sdk。
 */
import { currentUid } from './auth';

export const USER_TABLE = 'user_data';

/** 旧名保留：D1 后端始终可用，缺绑定会在接口层返回 SERVICE_UNAVAILABLE */
export const BMOB_READY = true;
export const CLOUD_READY = true;

/** 当前登录用户 objectId；未登录返回 null */
export function currentUserId() {
  return currentUid() || null;
}

export default null;
