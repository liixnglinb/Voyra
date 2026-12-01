# 账号、云数据与多设备同步（Cloudflare D1）

2026-12 起，账号、`user_data` 与点赞全部存放在 Cloudflare D1（Pages Functions 绑定 `DB`），不再依赖 Bmob 运行时。浏览器只与同源 `/auth`、`/cloud-data`、`/likes` 通信。

## 账号与密码

- 注册与登录都由 `functions/auth.js` 处理，用户表为 `voyra_users(uid, username, username_lc, pass_hash, created_at, updated_at)`；`username_lc` 唯一，因此账号名不区分大小写。
- 密码用 WebCrypto PBKDF2-SHA256 加盐哈希后保存，格式 `pbkdf2-sha256$20000$<salt>$<hash>`。迭代次数写在串里，之后调整不会让旧密码失效。选择 2 万次是为了落在 Workers 免费版 10ms CPU 预算内。
- 同一账号 15 分钟内连续失败 10 次会被限流 15 分钟（`voyra_auth_failures`），避免在线撞库。

## 设备会话

- 登录成功签发 32 字节随机设备凭证；D1 `voyra_device_sessions` 只保存它的 SHA-256 摘要，有效期 30 天。
- 每台设备的凭证独立。重新登录或退出只撤销发起请求的那台设备的旧凭证，其他设备不受影响。
- 前端把 `{uid, username, loginAt, expiresAt, deviceToken}` 存在 `voyra_session_v1`；没有设备凭证的旧会话需要重新登录。
- 请求校验 `Origin` 白名单、体积上限与 15 秒超时；响应 `Cache-Control: no-store`，不返回内部诊断或原始令牌。

## 云数据

- 表结构：`voyra_user_data(object_id, uid, user_key, key, value, created_at, updated_at)`，按 `(uid, key)` 建索引。
- `/cloud-data` 支持 `list / save / delete`，返回字段保持旧的 `objectId / userKey / key / value / createdAt / updatedAt`，所以 `src/lib/device-session.js` 里的查询适配层与 `schedule-cloud.js` 无需改动。
- 账号归属由服务端从设备会话推导，客户端传入的 `userKey` 一律忽略；改删别人的 `objectId` 返回 403。
- `key` 必须匹配 `^[A-Za-z0-9_-]{1,100}$`；分页 `offset` 0–4999、`limit` 1–100；课表键 `schedule-classes-v1` 不允许整表删除。

## 点赞

- `/likes` 用 `voyra_pelican_votes(file, voter)` 记录，主键天然去重。登录用户按 `u:<uid>` 计票，未登录按浏览器随机 `voter` 计票，一个浏览器对同一模型最多一票。
- 旧的 Bmob 全局计数迁入 `voyra_pelican_legacy` 后叠加显示，历史票数不丢。

## 旧 Bmob 数据迁移

- 迁移只在“D1 里查不到该账号”时触发：用用户刚输入的账号密码向 Bmob 验证一次，成功则保留原 `objectId` 作为 uid、把 `user_data` 全量分页导入，并把密码重新哈希存进 D1。
- 导入是幂等的（`INSERT OR IGNORE`），旧库不删除、不改写；第二次登录起完全离线于 Bmob。
- Bmob 明确不可用（欠费 10007、停服、网络失败）时冷却 10 分钟，避免每次未知账号登录都去撞一次；此时用户会看到“账号或密码不正确”，需要重新注册。**只要 Bmob 仍可访问，老用户按原账号密码登录即可自动完成迁移。**
- 迁移前已经登录、设备凭证仍有效的用户不必重新注册：`GET /auth` 带设备凭证会返回 `claim.needed`，前端弹出“继续使用旧账号”，设置密码后按原 uid 建立 D1 账号（`action=claim`），原云端数据与课表一并保留。该操作只对“新库里还没有这个 uid”的设备开放，重复调用返回 409。

## 部署

- Pages 项目需要 D1 绑定，变量名必须是 `DB`（线上在控制台配置，本地 `wrangler.toml` 仅用于 `wrangler pages dev`）。
- `VITE_BMOB_APPLICATION_ID` / `VITE_BMOB_REST_API_KEY` 仅在迁移期需要，Bmob 完全停服后可删除。
- 表在首次请求时自动 `CREATE TABLE IF NOT EXISTS`，不会迁移、重建或删除既有业务表。
- D1 免费额度：每天 500 万行读、10 万行写、5GB 存储，对个人站足够。

## 验证

- `npm run test:session:data`：真实处理函数 + 内存 SQLite，覆盖注册登录、密码哈希、双设备、单端退出、伪造/过期凭证、越权改删、分页边界、登录限流、旧账号迁移与点赞去重。
- `npm run test:schedule:sync:data`：课表历史版本、分页、合并与本机备份。
- `node build-tools/verify-d1-backend.mjs`：需要先 `npm run build` 并启动 `npx wrangler pages dev dist --port 8788`，用真实浏览器走注册、写入、换设备登录、点赞与登录弹窗。
- 线上验证应使用专门创建的临时账号与测试记录，完成后只清理该账号拥有的测试数据。
