# 广投专家库接入 304 官网

## 访问路径与运行方式

作品画廊「广投专家库」卡片在新标签页调用 `/api/demos/expert-library/launch`，经 `/projects/expert-library/` 固定跳转到 `https://experts.304aistudio.cn/`。
预定链路为 ECS HTTPS → 专用 SSH 反向 Unix socket → 台式机回环网关 17862 → 专家库 Web 17860。

专家库含真实档案和附件。本次使用独立 HTTPS 账号，仅向同一所有者提供本机应用访问权限。网关拒绝未认证请求及跨站写入，凭据保存在本机忽略目录，不提供本机免登入口，原本机会话只在回环内传递。启动器照常启动 Qdrant 和向量模型，停用专家库时释放这些进程。网关在服务停止时返回 503。

## 已验证

- 后端固定跳转 7 项、前端类型检查及 35 项测试、AIRI 与专家库网关 9 项测试通过。
- 临时用专家库原启动器启动当前真实本机应用。未登录 API 返回 401，登录后页面与 JS 为 200，真实语义检索返回结果，模型没有回退到关键词。测试结束后 17860、17861、17863、17864 均释放。
- 已准备隐藏网关启动脚本、专用 SSH 公钥和校验用主机公钥。私有材料仅在当前用户可读的忽略目录。全局 skill 位于 `~/.codex/skills/304-website-relay`，`quick_validate.py` 校验通过。

## 正式发布接续

- 当前浏览器中的阿里云工作台要求扫码，现网专家库入口尚未发布。网站起始代码为 `main/a5c7dce`。
- 登录后核对 ECS 当前发布和 DNS，再只添加 `experts` 记录，使用 `scripts/setup-expert-library-relay.sh` 加入独立账号。校验阿里云终端的主机公钥指纹与本机已验证的主机公钥一致。随后启动专用 SSH 转发并核对云端 socket。
- 为 `experts.304aistudio.cn` 签发独立证书。通过已有 Nginx 临时 HTTP 段提供 `/.well-known/acme-challenge/`，用本次专用 webroot 签发，证书文件安装到 `/srv/304aistudio/deploy/certs/experts/`。正式 Nginx 配置已经有相同 webroot；部署后验证续期和重载所需的路径。
- 通过 304 生产发布手册校验应用提交，保留业务卷并完成备份演练、服务器和外部 smoke。实际验证官网点击、可信 TLS、匿名 API 拒绝、授权读取及本机停用后的离线结果。发布前不要把本地验收标记为公网通过。
