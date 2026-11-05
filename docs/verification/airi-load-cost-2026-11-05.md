# AIRI 密码维护、费用与加载量核查

本轮开始于2026-11-05，跨夜完成。用户要求简化演示密码，并核实子域名转发费用、
首访加载量和优化方案。运行网站镜像仍为 `30c68e08241e57ba0d2564365259ca6c9a96e2db`。

## 已执行的维护

- 已按用户指定值更新本机演示密码哈希及访问说明，轮换签名密钥以撤销旧会话。
  密码值及签名材料只在忽略目录，不写入本报告或Git。
- 实测旧会话401、旧密码401、新密码登录303、舞台200。
  公网复查两次302、密码页200、未登录设置401、登录303、舞台/JS/设置200、WSS101、投资health200。
- 重启时发现同步调用视觉启动器会阻塞访问网关，改为隐藏后台启动，
  不等待视觉启动器退出。舞台原有自检仍显示实际模型状态。
  PowerShell语法检查、真实任务重启及公网检查通过，两个演示任务均Running。
- 运维修复已推送main：`3a53f156505767142e6e5dce1e0f8cc44fd06607`。
  不需要为本机启动器和密码重建网站运行镜像。
- [对应GitHub CI 42060479355](https://github.com/GUET1-304A/Club-Website/actions/runs/42060479355)
  已completed/success。文档补录后HEAD可更高。
- AIRI任务AIRI-049已记录本轮证据。Wiki结构错误0，50篇current、6篇历史来源待复核，未盲目刷新。
- 交付文档已保存在本地提交。正常推送两次均被GitHub远端以`fatal error in commit_refs_rules`
  拒绝，未强推、未修改保护规则。启动修复3a53f15已成功推送且对应CI通过；本轮文档仍待远端同步。

## 费用结论与依据

此次投资和AIRI使用既有域名下的普通A记录、原ECS、原固定公网带宽、
OpenSSH与Nginx转发和Let's Encrypt证书，没有购买额外域名、穿透套餐、CDN、OSS或新服务器。

| 项目 | 本次接入的新增收费判断 |
| --- | --- |
| investment/airi两个普通子域名记录 | 不逐个购买子域名，不新增域名注册费，当前使用免费DNS基础记录 |
| Let's Encrypt证书 | 签发机构不收证书费 |
| OpenSSH/Nginx自建转发 | 无按项目或隧道收取的软件套餐费 |
| 既有ECS及固定带宽 | 延续原套餐，固定带宽按配置和时间收费，不按新增子域名计费 |
| 后续带宽升级、付费CDN/OSS、模型API | 分别按购买或原服务使用规则计费，不能视为购买域名即包含 |

服务器部署时控制台已核对为5Mbps、按固定带宽。此次未变更计费方式。
本轮新的详情页数据加载未完成，未把其空白界面当作最新计费证据，也未声称审计全账户账单。

官方文档（本轮已打开核对）：

- [阿里云DNS选型与计费边界](https://help.aliyun.com/zh/dns/choose-dns-services)：
  普通子域名记录不另外按域名购买，独立托管Zone及额外产品另计。
- [ECS公网带宽计费](https://help.aliyun.com/zh/ecs/public-bandwidth)：
  固定带宽按带宽配置与时长，流量计费则按实际出网流量。
- [Let's Encrypt FAQ](https://letsencrypt.org/docs/faq/)：证书本身不收费。

## 实际加载量

单位为十进制MB。AIRI本次构建目录共有1300文件、421.17MB，包括69.33MB调试map。
目录大小不等于每次访问下载量。

| 范围 | 测量结果 | 解释 |
| --- | --- | --- |
| 基础界面静态请求 | 130项，传输2.804MB，解压后10.376MB | 浏览器Resource Timing实测；DOM约2.94秒、load约3.18秒 |
| 默认Hiyori Pro角色包 | 33.154MB ZIP | 源码默认preset-live2d-1映射该文件；本地文件实际大小 |
| 轻量Hiyori Free角色包 | 13.048MB ZIP | 可作为轻量演示选项，不能默默替换用户外观偏好 |
| 离线预缓存清单 | 695 URL，其中694个本地文件共172.918MB未压缩 | 包括全部5个WASM和三套DuckDB实现 |
| 离线缓存现行传输量 | 约150.50MB | 根据现行GET压缩规则的估算，包含基础资源，不能重复相加 |

测试保留了既有浏览器个人数据、IndexedDB模型存储和已安装缓存数据，只临时禁用该标签的
HTTP缓存并绕过Service Worker响应。不是删除全部用户数据后的全新设备测试。
初始CDP事件缓冲截断，因此最终大小与时序采用浏览器标准Resource Timing，
而不使用截断事件的502KB部分结果。未把3.18秒界面load视为角色、设备与全部模型就绪。
测试标签的临时缓存设置已恢复。

全新设备若把离线缓存和默认角色都取完，在当前规则下可能达到约180MB级流量，
还可能追加实际使用的字体/其他模型。离线安装在后台进行，不是必须全取完才能交互。
不能给全部配置和设备承诺统一“完全就绪大小”。

## 压缩和传输瓶颈

对同一13.048MB角色包进行有界流式读取，不保留下载文件：

| 路径 | 耗时 | 说明 |
| --- | --- | --- |
| 台式机4173回环 | 0.031秒 | 本机文件读取参考 |
| HTTPS公网转发 | 18.738秒 | 经本机现有代理及官网链路，单客户端实测约5.57Mbps |

该结果接近既有5Mbps带宽量级，不能将客户等待主要归因于台式机磁盘或GPU。
5Mbps理论上约0.625MB/s，33MB角色单独传输就约53秒，多客户端共享同一出口。
路由、延迟、瞬时吞吐及模型解码会影响实际时间，不用本机结果保证客户时延。

JS真实GET已启用gzip（例如2.431MB脚本实际约749KB）；HEAD没有返回Content-Encoding，
因此没有用HEAD误判整个站点都未压缩。
五个WASM真实GET均无Content-Encoding，合计142.887MB：

- DuckDB MVP 37.346MB、EH 32.604MB、COI 32.320MB。
- ONNX Runtime 26.828MB、ASR 13.789MB。

本地gzip level6估算上述WASM可降至32.344MB，少传110.543MB。
若缓存清单完全不变、仅给WASM启用相当压缩，清单传输估值可从150.50MB降至39.95MB。
这些是文件压缩估算，不是已实施后的公网验收结果。

原始证据均在忽略目录：airi-resource-inventory.json、airi-resource-timing.json、
airi-precache-inventory.json、airi-precache-compression.json、airi-compression-analysis.json、
airi-model-transfer-benchmark.json、airi-public-verification.json。

## 优化建议（尚未实施）

1. 先缩小PWA预缓存，只缓存基础应用壳。WASM、角色、语音和可选功能按需获取并保留版本缓存，
   不在初访时预取三套互斥的DuckDB实现和未启用功能。
2. 对必要WASM提供gzip/Brotli或预压缩版本，保持访问密码和正常TLS校验。
   只压缩静态资源，不扩大私人配置接口的缓存范围。
3. 提供轻量演示角色选项：13MB版本相对默认33MB约少20MB，外观/动作差异需明确选择。
4. 将公开构建资产部署在既有云服务器，业务接口/计算继续转发台式机，可减少上行与隧道依赖，
   但不会突破既有5Mbps出口。再按真实并发量评估付费带宽升级/CDN。

前三项可在不购买新云产品的前提下实施。当前没有改变PWA、WASM压缩、角色选择、
服务器带宽或云产品订购；本轮实际完成的是密码维护、启动阻塞修复和诊断。

机制参考：[Workbox预缓存](https://developer.chrome.com/docs/workbox/modules/workbox-precaching)、
[Nginx gzip模块](https://nginx.org/en/docs/http/ngx_http_gzip_module.html)。
