# 构建与发布

配置位于 \x60config/sources.json\x60，板型、内核配置及补丁位于 \x60userpatches/\x60。Actions 在原生 ARM64 runner 的 Ubuntu 容器中调用固定提交的 Armbian Build。

| 产物 | UTC 排程 | 新加坡时间 | 发布位置 |
| --- | --- | --- | --- |
| APT 包 | 每周一 02:17 | 每周一 10:17 | \x60apt\x60 Release |
| microSD 镜像与 LK 启动文件 | 每月 1 日 02:43 | 每月 1 日 10:43 | \x60image-<构建版本>\x60 Release |

在 Actions 手动运行 **Build Rongyue E5 Armbian** 默认构建并更新 APT 源。手动选用 \x60verify_image\x60 时，完整镜像作为该次 Actions 运行的 artifact 提供。月度 Release 由月度定时任务发布。

每次运行读取 kernel.org 的最新稳定版本并锁住 Git 标签指向的提交。新版本若与板级补丁不兼容，构建会报错，已有 APT 索引和镜像仍可使用。更新补丁时需要继续核对 SD、面板、USB、PMIC 和模块的配置。可用 \x60xz -dc userpatches/kernel/rongyue-e5/0001-sprd-e5-port.patch.xz\x60 查看板级补丁。

APT 使用 Release assets 提供 flat repository。配置 \x60APT_PUBLIC_KEY\x60、\x60APT_SIGNING_FINGERPRINT\x60 两个 Actions variables 和 \x60APT_SIGNING_KEY\x60 secret。\x60apt\x60 Release 要允许替换 \x60Packages.gz\x60 和 \x60InRelease\x60。发布先上传带版本号的包文件，再替换索引和签名。旧包文件用于已经更新索引的客户端，仓库维护时应关注 GitHub 的单个 Release 资产数量上限。

每次发布都保留 kernel.org 基础源、Armbian Build 源码、E5 补丁、实际编译使用的内核配置和构建输入清单。APT 包的源码在对应的 \x60sources-<构建版本>\x60 Release。
