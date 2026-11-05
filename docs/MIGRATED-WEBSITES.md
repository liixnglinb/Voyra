# Voyra 独立网页

三个网页已迁入本仓库 `public/`，由 Cloudflare Pages 随主站构建和发布。

| 网页 | 源码与静态资源 | 正式入口 | 迁移源版本 |
| --- | --- | --- | --- |
| 湖南人文科技学院校园导览 | `public/campus/` | https://lxlrwxs.top/campus/ | `c62332622d88965c92474a249ef79b6191a9cfed` |
| FORM 动作馆 | `public/form/` | https://lxlrwxs.top/form/ | `aaec7a467ae620ce60204537f419910805d24c8a` |
| 拾味 SHIWEI | `public/shiwei/` | https://lxlrwxs.top/shiwei/ | `5e0a4105acb4e0a4c71f2dd6bd4290fd55f276f1` |

## 开发与发布

运行根目录 `npm run dev` 或 `npm run build`。三页使用浏览器原生 ES Modules，不依赖原 Sites 域名和托管环境。校园原来由 Vite 注入的四份样式已改为 HTML 样式表链接，底图使用相对路径。FORM 与拾味保持各自原生模块和资源目录；食物图片与来源清单完整保留。首页卡片通过 `staticPage: true` 直接打开对应路径。

修改这些目录后提交 GitHub `main`，由现有 Cloudflare Pages Git 集成部署。不要将 `.git`、`.openai`、本机环境变量、浏览器备份或测试个人记录上传到 `public/`。

## 浏览器数据

记录仍保存到当前浏览器，不新增账号或服务器数据存储。

- 拾味继续使用 `shiwei:nutrition:v1`，支持 JSON 导出及合并导入。旧地址记录需在原地址导出，然后在新地址顶部菜单导入；冲突保留已有记录，重复导入不重复添加。
- FORM 收藏继续使用 `form-movement-favorites-v1`。切换域名时，原域名的收藏不会自动跨域共享。
- 校园自定义地图可使用原有“导出项目 / 打开项目”迁移 JSON。

旧托管地址不再作为主页入口；不删除旧地址中的浏览器记录，以便用户先行备份。部署或清理托管项目不能代替个人数据导出。

## 保留范围

校园 99 个地点与查询、原图对照、项目编辑及导入导出；FORM 32 个动作、肌群筛选、动作演示、热身与收藏；拾味 552 种食物、原营养算法、餐盘、计划、趋势及导入导出均随迁移保留。
