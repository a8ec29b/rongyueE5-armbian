# 上游与许可证

| 来源 | 用途 | 许可证 |
| --- | --- | --- |
| [sprd-linux-devs/e5-linux](https://github.com/sprd-linux-devs/e5-linux/tree/3dd5ded2aa645882face21169bce154d44a06388) | E5 内核配置、原厂启动链、Android v4 打包和试启动实现 | MIT，保留上游版权声明 |
| [sprd-linux-devs/linux](https://github.com/sprd-linux-devs/linux/compare/a2de78ee6ed8...4becc355f6505274ffeec5f7901fe941dba75c7e) | 基于 7.2.11 的 E5 端口，前移至 7.4 | Linux GPL-2.0-only，具体文件保留原许可证与版权 |
| [CharlesGool/e5-sleep-kernel](https://github.com/CharlesGool/e5-sleep-kernel/tree/8e80697d8a3044d0d3550ebb511e68e32e296f33) | ST7365P 抖动和 TLSC6x 触控修复。看门狗与 DPU suspend 修复已存在于内核端口中 | 内核补丁 GPL-2.0-only |
| [dikeckaan/mu300-linux](https://github.com/dikeckaan/mu300-linux/releases/tag/v2026.12.09.1) | 同系列 Unisoc 板子的 LK 跳转和主线 7.3 构建参考。LK 包装逻辑经由 E5 上游引入 | 项目 MIT，内核补丁 GPL-2.0 |
| [CharlesGool/e5-openwrt-flasher](https://github.com/CharlesGool/e5-openwrt-flasher/tree/59779c407d539ea3caf091bcab09160a6c8b6ee6) | 信息屏「详细信息」页的功率监测卡片，以及待机功耗的参考实测 | `build/`、`tests/`、`overlay/`、`upstream/` 为 MIT，内核为 GPL-2.0-only |
| [CharlesGool/e5-powermon v1.4](https://github.com/CharlesGool/e5-powermon/tree/ed5e6c330a4b99a31836f63d390d1833d0176d6b) | 上述卡片的数据来源，供核对采样口径、充电会话和挂起功耗估算 | 源码和 1.4 发布包未找到明确再分发许可，作为行为参考 |
| [Armbian Build](https://github.com/armbian/build/tree/9785444db509fd962d4588a518bfba08038b840e) | 内核 Debian 包、CLI BSP 与 Debian Trixie 镜像 | 构建框架 GPL-2.0 |

OpenWrt 的 E5 信息屏使用 Cage/Cog、uhttpd/ucode 和设备 RPC。Armbian 试用版复用 MIT 许可的概览界面，通过本机接口读取 Linux 状态。构建方式和源码出处见[信息屏移植](infoscreen.md)。

仓库自有脚本使用 MIT；内核补丁使用 GPL-2.0-only。`vendor/kernel/` 保存沿用的许可证。
