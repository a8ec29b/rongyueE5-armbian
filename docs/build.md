# 构建与发布

配置位于 `config/sources.json`，板型、内核配置及补丁位于 `userpatches/`。Actions 在原生 ARM64 runner 的 Ubuntu 容器中调用固定提交的 Armbian Build。

| 产物 | UTC 排程 | 新加坡时间 | 发布位置 |
| --- | --- | --- | --- |
| APT 包 | 每周一 02:17 | 每周一 10:17 | `apt` Release |
| 系统镜像与 LK 启动文件 | 每月 1 日 02:43 | 每月 1 日 10:43 | `image-<构建版本>` Release |

在 Actions 手动运行 **Build Rongyue E5 Armbian** 默认构建并更新 APT 源。手动选用 `verify_image` 时，完整镜像作为该次 Actions 运行的 artifact 提供。月度 Release 由月度定时任务发布。一次镜像构建为 TF 和 eMMC 安装提供同一套文件，eMMC 安装器从系统镜像提取 ext4 根分区。

每次运行读取 kernel.org 的最新稳定版本并锁住 Git 标签指向的提交。新版本若与板级补丁不兼容，构建会报错，已有 APT 索引和镜像仍可使用。更新补丁时需要继续核对 SD、面板、USB、PMIC 和模块的配置。可用 `xz -dc userpatches/kernel/rongyue-e5/0001-sprd-e5-port.patch.xz` 查看板级补丁。

APT 使用 Release assets 提供 flat repository。配置 `APT_PUBLIC_KEY`、`APT_SIGNING_FINGERPRINT` 两个 Actions variables 和 `APT_SIGNING_KEY` secret。`apt` Release 要允许替换 `Packages`、`Packages.gz` 和 `InRelease`。发布先上传带版本号的包文件，再替换索引和签名。旧包文件用于已经更新索引的客户端，仓库维护时应关注 GitHub 的单个 Release 资产数量上限。

每次发布都保留 kernel.org 基础源、Armbian Build 源码、E5 补丁、实际编译使用的内核配置和构建输入清单。APT 包的源码在对应的 `sources-<构建版本>` Release。
