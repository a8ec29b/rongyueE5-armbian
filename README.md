# 荣悦 E5 Armbian

面向荣悦 E5（Unisoc UMS9621 / T157–T158，Android 设备代号 `ums9158_1h10`）的 Debian Trixie arm64 Armbian。内核以 kernel.org 的最新稳定版为基础，使用社区的 E5 板级移植。当前移植基线为 Linux **7.4**。

[GitHub Releases](https://github.com/a8ec29b/rongyueE5-armbian/releases) 每月发布一套 Armbian 镜像及配套 LK 启动文件，可用于 TF 卡试启动和 eMMC 安装。已在 E5 上验证两种存储方式以及 USB SSH。

- [刷机和恢复](docs/install.md)
- [APT 源与内核更新](docs/updates.md)
- [构建和发布维护](docs/build.md)
- [上游来源与许可证](docs/upstream.md)
- [信息屏移植试用](docs/infoscreen.md)
