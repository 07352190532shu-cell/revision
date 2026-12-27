# Susan & Sis’s Study Garden

## 离线使用

打开 StudyGarden.html。原版数据保存在原浏览器里，旧版先导出备份，在新版「家庭账户」导入。新版会创建独立档案，不会覆盖同名档案。若需要，在导入的档案中点「设为接收学习包的档案」。

打开「学习收件箱」，用支持文件夹访问的浏览器选择专用 StudyInbox 文件夹。只读顶层以 .study.json 结尾的文件。首次可用随附的遗传力样例检查归类。相同内容不重复入库。只有接收档案处于打开状态时才会检查。将学习包放进文件夹需要单独的写入权限。别在文件夹中存放隐私材料。浏览器若未记住授权，请重新授权。

## 源码与测试

使用 Node.js 24，在源码目录依次运行

    node build.cjs tests/offline.html
    node tests/client.cjs
    node tests/cloud.mjs
    node tests/integration.mjs

不需要额外依赖。离线网页和云端脚本来自同一份源码。tests/client.cjs 模拟前端交互和文件夹，tests/cloud.mjs 使用内存 SQLite 模拟 D1。

## 云端版

构建命令为 node build.cjs。沿用 .openai/hosting.json 已登记的私有项目，由 Sites 工具保存源码、打包、部署并应用 drizzle 迁移。不要把 Worker 当做静态 HTML 上传。服务端依赖受信的站点登录网关注入用户身份，不能直接公开到允许自行设置身份头的服务器。

部署完成后再连接站点的 ChatGPT 插件。save_study_material 可提交明确指定的资料，study_delivery_status 返回待收批数。尚未入库的学习包以明文暂存在该登录用户的独立收件箱，进入指定档案后导入。成功写入后清除暂存原文，保留去重标识。不同家庭档案共用一个网站登录身份，可分别设密码。每个登录身份的云端档案总量限制为 1.9 MB。多端冲突时，先导出本机备份再刷新。
