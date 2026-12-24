# 上游与许可证

| 来源 | 用途 | 许可证 |
| --- | --- | --- |
| [sprd-linux-devs/e5-linux](https://github.com/sprd-linux-devs/e5-linux/tree/3dd5ded2aa645882face21169bce154d44a06388) | E5 内核配置、原厂启动链、Android v4 打包和试启动实现 | MIT，保留上游版权声明 |
| [sprd-linux-devs/linux](https://github.com/sprd-linux-devs/linux/compare/a2de78ee6ed8...4becc355f6505274ffeec5f7901fe941dba75c7e) | 基于 7.2.11 的 E5 端口，前移至 7.4 | Linux GPL-2.0-only，具体文件保留原许可证与版权 |
| [CharlesGool/e5-sleep-kernel](https://github.com/CharlesGool/e5-sleep-kernel/tree/8e80697d8a3044d0d3550ebb511e68e32e296f33) | ST7365P 抖动和 TLSC6x 触控修复。看门狗与 DPU suspend 修复已存在于内核端口中 | 内核补丁 GPL-2.0-only |
| [dikeckaan/mu300-linux](https://github.com/dikeckaan/mu300-linux/releases/tag/v2026.12.09.1) | 同系列 Unisoc 板子的 LK 跳转和主线 7.3 构建参考。LK 包装逻辑经由 E5 上游引入 | 项目 MIT，内核补丁 GPL-2.0 |
| [Armbian Build](https://github.com/armbian/build/tree/9785444db509fd962d4588a518bfba08038b840e) | 内核 Debian 包、CLI BSP 与 Debian Trixie 镜像 | 构建框架 GPL-2.0 |
| [Enceka/kernel_sprd_ums9158](https://github.com/Enceka/kernel_sprd_ums9158/commit/e04e4e0354d4) | UMS9621 CSI、DCAM 配置和原厂相机连接参考 | 内核代码 GPLv2，保留 UNISOC 版权声明 |

E5 信息屏的当前实现由 Cage/Cog 前端和 uhttpd/ucode 后端组成。后端的 ubus、UCI、procd 和专用 RPC 同时承担蜂窝、流量、短信、电源和系统设置。当前集成到 Debian 的显示功能为内核 DRM、framebuffer、背光和触控。信息屏应用留待后端可独立于 OpenWrt 时移植。

仓库自有脚本使用 MIT；内核补丁使用 GPL-2.0-only。`vendor/kernel/` 保存沿用的许可证。
