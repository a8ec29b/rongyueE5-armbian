# E5 信息屏移植

试用版沿用 OpenWrt 信息屏的概览样式。后端读取 Linux 的电池、热区、内存和根文件系统状态，页面每两秒刷新。实机启动沿用 Cage 和 Cog，以当前本地登录会话的权限访问 DRM 和输入设备。

## 功率监测移植参考

目标页面是 e5-openwrt-flasher README 展示的「详细信息 → 功率监测」。首批移植内容包括当前充放电功率、可切换时间范围的耗电与电量曲线、充电会话，以及过去 24 小时按状态统计的平均耗电和累计时长。图表时间轴使用设备本地时区。 [截图与功能说明](https://github.com/CharlesGool/e5-openwrt-flasher/blob/59779c407d539ea3caf091bcab09160a6c8b6ee6/README.md#待机功耗)

页面代码由 flasher 的 `overlay/` 提供，采用 MIT，可在保留版权声明和许可全文的前提下改用 Armbian 的数据接口。OpenWrt 卡片通过 `/api/plugins/powermon/status` 读取另一项目的采样与聚合结果。该项目的 1.4 源码和发布包尚未找到明确再分发许可，Armbian 侧可根据 Linux 接口独立实现。 [卡片源码](https://github.com/CharlesGool/e5-openwrt-flasher/blob/59779c407d539ea3caf091bcab09160a6c8b6ee6/overlay/sleep7-overlay/usr/share/e5-infoscreen/www/powermon-card.js) · [采样器说明](https://github.com/CharlesGool/e5-powermon/tree/ed5e6c330a4b99a31836f63d390d1833d0176d6b)

- **亮屏与熄屏**以实际背光为准。E5 控制台试验中，DRM 输出进入非活动状态后背光仍亮，按 DRM 状态分类会误算。
- **插电与充电**分开记录。E5 电量计的电压与有符号电流可估算电池端充放电功率。插电时这组读数无法给出 USB 输入或整机供电功率。
- **深度休眠**从挂起前后两次读数估算，可用 `CLOCK_BOOTTIME` 与 `CLOCK_MONOTONIC` 的增量差计算挂起时长。读取并验证 Armbian 电量计的分辨率之后，再提供休眠平均功耗。截图中的 39 mW 来自上游 OpenWrt 过夜测试。
- **采样和渲染**各自调度。系统运行时低频记录并批量写盘，查看详情时读取历史并重绘，系统挂起期间由唤醒后的样本补记。热点状态从 Armbian 的实际 AP 服务取得。

## 轻量控制台试用

把 `infoscreen/e5-infoscreen-console` 复制到 E5，在当前活动虚拟终端（如 `tty1`）执行 `bash e5-infoscreen-console`。它使用内核已有的 framebuffer 控制台和系统自带工具，显示时钟、电量、充电状态、电池温度、内存和磁盘用量。面板显示英文以适配内核控制台字体。

亮屏时每 15 秒刷新，键盘空闲一分钟后请求控制台息屏并阻塞等待读键。键盘输入会恢复刷新，按 `q` 或 Ctrl+C 退出。触控与 E5 实体电源键的交互需要进一步适配。

E5 实测在 320×480 面板显示了真实电量、温度、内存和磁盘数据。空闲一分钟后 DRM 输出进入非活动状态，进程阻塞待读，RSS 约 3.2 MiB。背光实际亮度仍为 62，因此这次验证只覆盖停止刷新和关闭 DRM 输出。结束试用后恢复了原来的 tty1，整机功耗尚待测量。

如果要保留图形和触控，可以用单进程 DRM/KMS 界面直接绘制少量固定控件，经 evdev 接收触摸和按键，并接管 E5 背光的物理开关。

## 网页试用包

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
