# E5 信息屏移植

试用版沿用 OpenWrt 信息屏的概览样式。后端读取 Linux 的电池、热区、内存和根文件系统状态，页面每两秒刷新。实机启动沿用 Cage 和 Cog，以当前本地登录会话的权限访问 DRM 和输入设备。

## 构建和试用

在有 `dpkg-deb` 的构建机上运行。生成的包可以直接用于 Debian Trixie arm64。

```bash
mkdir -p out
infoscreen/build-deb out/e5-infoscreen-armbian_0.1.0_all.deb
```

将包复制到 E5 上后安装。

```bash
pkexec apt install ./e5-infoscreen-armbian_0.1.0_all.deb
```

在 E5 的活动虚拟终端（如 `tty1`）以普通用户登录，运行 `e5-infoscreen`。命令会输出 PID；可切换到另一个虚拟终端或在 SSH 中以同一用户执行 `kill -TERM <PID>` 关闭面板会话。Debian 的 Cage 通过 libseat 使用 logind 的活动座席，USB SSH 适合预览和取日志，面板会话需要本地 VT。

用普通浏览器验证数据和页面时，运行 `e5-infoscreen --serve` 并打开输出的本机地址。也可以在源码目录执行 `infoscreen/e5-infoscreen --serve`。在 E5 上经 SSH 启动预览后，把输出的端口通过 SSH 本地端口转发访问。接口只绑定回环地址。

## 上游与许可证

网站外观和部分前端逻辑来自固定的 `e5-linux` 提交，其 `base/` 源自 Enceka 的信息屏 1.6.7。两处源树给这部分代码的许可证均为 MIT。源码及 Debian 包均保留 Enceka 的版权声明和 MIT 许可全文。Cage、Cog 和字体通过 Debian 软件包安装，各自沿用 Debian 包中的许可证。 [E5 屏幕适配](https://github.com/sprd-linux-devs/e5-linux/tree/3dd5ded2aa645882face21169bce154d44a06388/devices/common/infoscreen) · [Enceka 原始源码和许可证](https://github.com/Enceka/infoscreen/tree/c9beb784e66ea5ac243e9bade78d5d9b0e962379)

## 仓库安排

先在本仓库的 `codex/e5-infoscreen` 分支验证面板启动、触控和退出后恢复控制台。应用代码和打包入口集中在 `infoscreen/`，因此同一分支可以联调 Armbian 的内核与设备节点。实机通过后，可以把该目录随项目合并，并把信息屏作为可选 Debian 包发布。

`Enceka/infoscreen` 的仓库面向 OpenWrt，E5 后续的共享适配位于 `e5-linux` 子目录。Git submodule 会拉入整个对应仓库，Armbian 仍需单独维护后端和会话入口。如果以后同一套 Debian 后端还要支持 T551M、M8 等机型，可以再拆成独立仓库，由各板级项目通过软件包版本引入。

试用版的范围是只读概览。蜂窝和短信适合走 ModemManager D-Bus；背光、电源键及息屏唤醒需要先在 E5 上核对内核和 logind 行为；热点和流量历史需按 Debian 的实际网络服务适配。OpenWrt 现有实现依赖 uhttpd、ucode、ubus、UCI、procd 和多项设备 RPC，可作为这些功能的行为参考。
