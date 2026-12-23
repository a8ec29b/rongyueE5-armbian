# 荣悦 E5 安装

准备一台已解锁且可通过 ADB 取得 root 的荣悦 E5、一张 microSD 卡，以及装有 Python 3 和 Android Platform-Tools 的电脑。先确认 Android 可正常启动，并备份原厂固件和重要数据。原厂 LK 会从 eMMC 加载 Linux 槽的内核与 initramfs，两槽的原厂启动链及 `vendor_boot`、`init_boot`、`dtbo` 应来自相同的固件。

## 从 TF 卡试启动

1. 从同一个发布下载 `Armbian-rongyue-e5.img.xz`、`rongyue-e5-boot.tar.xz` 和 `SHA256SUMS`。用 `sha256sum --ignore-missing -c SHA256SUMS` 校验，确认这两个文件都报告成功。
2. 用 `lsblk` 核对 TF 卡，并卸载它的分区。下列命令会覆盖整张卡。将 `/dev/sdX` 换成卡的设备路径。

   ```sh
   xz -dc Armbian-rongyue-e5.img.xz |
       pkexec dd of=/dev/sdX bs=4M iflag=fullblock conv=fsync status=progress
   ```

3. 将卡插入 E5，从正常运行的 Android 连接 ADB。解包并设置一次试启动。

   ```sh
   tar -xf rongyue-e5-boot.tar.xz
   ./e5-boot flash-trial Image initrd.lz4 --backup e5-original-boot
   adb reboot
   ```

   多台设备连接时，将 `--serial 序列号` 传给 `e5-boot`，并为 ADB、fastboot 分别指定同一台设备。工具保存非活动槽的 `boot` 和原始 A/B 控制块，启动镜像回读通过后才设置试启动。

4. 通过 USB NCM 连接 `ssh root@192.168.19.1`，也可使用串口 `ttyS1,115200`。Armbian 初次登录使用 `root` 和 `1234`，随后会提示改密并创建普通用户。

如果 LK 回到 Android，可进入 fastboot，用 `fastboot set_active b` 选择 Linux B 槽并重启。若安装时 Android 在 B 槽，则选择 Linux A 槽。试启动保持有限次数。找不到标签为 `rongyue-e5` 的 TF 根分区时，initramfs 等待约 30 秒后重启，LK 可回退到 Android。需要手动回退时，在 fastboot 选中原 Android 槽。

## 安装到 eMMC

**这会清除 Android 的 `userdata`，其中包括应用、设置和用户文件。** Linux 继续使用原厂 LK 和原厂设备树，根文件系统放进原有的 `userdata` 分区。拔卡后可以直接启动 Armbian。

1. 在电脑上解压同一个镜像。把解压后的 `Armbian-rongyue-e5.img` 和同一启动包里的 `e5-boot`、`Image`、`initrd.lz4` 经 SSH 或读卡器传到 TF 系统的目录，例如 `/var/tmp/e5-install`。TF 卡需留有足够空间存放解压镜像和启动文件。
2. 以 root 登录运行中的 TF Armbian。在文件所在目录执行安装命令。

   ```sh
   ./e5-boot install-emmc Armbian-rongyue-e5.img Image initrd.lz4 \
       --backup e5-emmc-backup --erase-userdata
   ```

   安装器先备份 eMMC 分区表、当前 Linux 槽的 `boot` 和 A/B 记录，再写入镜像中的 ext4 分区并校验回读。安装器沿用现有 GPT，仅扩展 ext4 文件系统。请将 `e5-emmc-backup` 和 TF 试启动时的 `e5-original-boot` 保存到电脑。

3. 正常关机，拔出 TF 卡，再开机连接 SSH。若手机进入 Android 启动画面，从 fastboot 显式选中安装器输出的 Linux 槽再重启。确认根来自 eMMC 后登记本次启动成功，然后无卡重启一次。

   ```sh
   findmnt -no SOURCE,FSTYPE /
   ./e5-boot mark-emmc-success
   reboot
   ```

   `mark-emmc-success` 以 root 执行。若工具原先放在 TF 的目录里，拔卡后需从电脑重新传入 `e5-boot`。实机确认根设备为 `/dev/mmcblk0p70`，默认 B 槽可以反复无卡启动。

若内置系统无法启动，可在 fastboot 恢复备份的 Linux 槽 TF 启动镜像，再插卡进入 Armbian。要恢复 Android，需要恢复原厂启动布局，并通过原厂恢复流程重新格式化 `userdata` 或从备份恢复数据。

## 离线生成启动镜像

使用原厂 `boot` 分区完整备份，以及同一 Armbian 构建的内核和 initramfs。

```sh
./e5-boot pack stock-boot.img Image initrd.lz4 armbian-tf-boot.img
./e5-boot pack --storage emmc stock-boot.img Image initrd.lz4 armbian-emmc-boot.img
```

两种安装共用发布中的系统镜像、内核和 initramfs。在 E5 上已验证 Linux 7.4 的屏幕启动日志和 USB SSH。蜂窝、Wi‑Fi、蓝牙及音频还需要相应厂商固件和实机验证。

## 蜂窝与 Wi-Fi 实机进度

原厂 `super` 的 ODM 包含 E5 的 WCN 和 GNSS 固件。通过只读映射取用同机固件后，Linux 7.4 已注册 `wlan0`。厂商固件留在设备上。已通过 WPA2 关联并从电脑经无线网络 SSH 到 E5。E5 热点功能仍待验证。

原版 `wcn_bsp` 在探测未完成时卸载会触发 SDIO 警告，且有卸载后访问 misc 设备和重复释放 SDIO 公用中断唤醒源的问题。`codex/e5-wcn-teardown` 的试验模块在 eMMC 实机通过三轮提前卸载，以及三轮完整的 WLAN 加载、`wlan0` 注册和 WCN 卸载。每轮先卸载 WLAN 和自动加载的蓝牙依赖，再卸载 `wcn_bsp`。本地构建的试验模块也通过了 WPA2 关联、双机 ping 和 Wi-Fi SSH。GitHub Actions 打包成功。开始停用已关联热点的 WLAN、准备换入打包模块时，E5 的 USB 仍可枚举并响应 ping，但 SSH 握手超时，未能取回新的内核日志。逐步复测确认先完成 WLAN 关联、双向连通和蓝牙 TTY 注册，再卸载两项子驱动。卸载 `wcn_bsp` 时，ramoops 捕获 `exit_wcn_sysfs → misc_deregister` 的 Oops。此前的 WLAN 卸载因固件版本同步失败提前返回，跳过了 misc 设备等注册项的清理。候选修复让 WLAN 在固件启动失败后仍完成清理，并回收失败的 WLAN 上电。蓝牙 TTY 的实际通信仍待验证。

蜂窝需要同机的 Android vendor 用户态和 E5 的 Unisoc ModemManager。原厂 vendor 有 `modem_control` 和 `cp_diskserver`。上游的提取流程还使用 bionic 与运行中 Android 的属性区。在 eMMC 安装上，Android 的 `userdata` 已用于 Armbian 根分区，应先从已有的同机备份查找 Android 运行时。 [上游提取脚本](https://github.com/sprd-linux-devs/e5-linux/blob/3dd5ded2aa645882face21169bce154d44a06388/rootfs/extract-android-vendor.sh)

为信息屏 LPA 构建 ModemManager 时，将 [APDU 卡槽补丁](../userpatches/deb-patches/modemmanager-26-unisoc-apdu-slot.patch) 加到上游 `rootfs/deb-patches/`，再运行 `rootfs/build-patched-debs.sh modemmanager`。用于 Debian Trixie 1.24.0-1+deb13u1 时，刷新上游第 12 个补丁的上下文以通过 `dpkg-source` 校验，并把双卡语音补丁新增的五个导出符号登记在 `debian/libmm-glib0.symbols` 中。本次 arm64 软件包以 `-Dtests=false` 构建，原测试的 Cinterion 调用记录初始化仍使用双卡补丁之前的字段布局。补丁复用 Unisoc 插件的 AT 路由，在 `CCHO`、`CGLA` 和 `CCHC` 后恢复端口原有 SIM 卡槽。基带启动后先验数据连接，再按实际 eUICC 槽位验 EID、卡上配置和下载。 [上游 Debian 打包脚本](https://github.com/sprd-linux-devs/e5-linux/blob/3dd5ded2aa645882face21169bce154d44a06388/rootfs/build-patched-debs.sh)

### 基带开机启动

E5 已安装适配版 `modemmanager` 与 `libmm-glib0`，版本 `1.24.0-1+deb13u1+e5.26`。实机从同机原厂 `super` 只读取得 vendor、系统库和 Runtime APEX，以原厂属性上下文和出厂属性生成 bionic 属性区。原厂文件留在 E5 上。

把 [e5-baseband](../tools/e5-baseband/) 目录和编译好的 ARM64 辅助程序复制到设备，在已安装适配版 ModemManager 的 E5 上以 root 执行。第 3 个参数是原厂基带固件槽，第 4 个参数是从 0 开始的默认 SIPC 数据卡槽。本机用原厂 A 槽基带固件，第 1 槽为默认数据卡。

```sh
./e5-baseband/install /path/to/android /path/to/android-properties a 0 ./e5-modem-loader-patch
systemctl enable e5-baseband.service ModemManager.service
```

辅助程序可在 ARM64 Debian 上用 `cc -O2 -o e5-modem-loader-patch tools/e5-baseband/modem-loader-patch.c` 构建。跨平台构建时可用 `aarch64-linux-gnu-gcc`。插着 USB 关机后，原厂 LK 可能以充电模式启动并传入 `modem=shutdown`，此时 SIPC 返回 `ENODEV`。`coldboot` 在私有 tmpfs 中准备一次性加载器以启动 NR 和 CH，继续使用已运行的 PM。实机已验证该流程能恢复 SIPC 和 ModemManager 枚举。

运行信息屏的普通账户需要加入 `e5-modem` 组并重新登录本地终端。策略要求该账户处于活动的本地会话，授权范围为 ModemManager 的设备控制接口。

```sh
usermod -aG e5-modem 用户名
```

原厂运行时复制到 `/var/lib/e5-baseband`。服务在私有挂载空间准备 Android 节点和属性区，启动同机的 `modem_control`、`cp_diskserver`、`refnotify`，待基带上线后加载 SIPC WWAN。ModemManager 使用端口白名单并等待基带服务就绪。eMMC 实机已重启验证这两个服务自动上线，USB SSH 可用。重启后重新拨号，联通 HTTPS 返回 200，LPA 读到第 2 槽有效 EID 和 5 个配置。

`tools/e5-baseband/build-properties` 在电脑上编译属性区生成器和加载器。输入是包含 `system/core`、`system/libbase` 的 AOSP 源码树及同机 Runtime APEX 的 `lib64/bionic/libc.so`。交叉构建需要 Clang、LLD 和 aarch64-linux-gnu 的 Debian sysroot 与 GCC 目录。将生成的两个工具复制到 E5，以 root 运行 `prepare-android`，输入是以分区名挂载的只读原厂 `super`、解包后的 Runtime APEX 目录、原厂槽位、属性工具目录以及一个新输出目录。成功后用输出目录及其 `dev/__properties__` 作为 `install` 的前两个参数。实机用 A 槽只读映射和已提取的同机 Runtime APEX 重跑，生成 318 个属性文件，bionic 中的 `getprop ro.vendor.radio.modemtype` 返回 `nr`。

ModemManager 端口白名单已部署。SIPC 模块需明确传入 `card=0` 或 `card=1`，对应插槽 1 和 2，原先的默认值 `-1` 会导致数据口被白名单排除。换槽时只卸载 `sipc_wwan` 本身，基带仍在使用其 `spipe` 依赖。第 1 槽联通物联卡通过 `3gnet` 和 `sipa_eth0` 验证外网 HTTPS。第 2 槽通过 ModemManager 读取了 eUICC EID，并下载安装了新配置。

### 恢复上次的蜂窝设置

信息屏的「设置 → 蜂窝网络」把数据卡、移动数据开关和每卡的 APN、漫游开关写入 `/var/lib/e5-infoscreen/cellular.json`。基带启动时读取上次保存的卡槽。`e5-cellular.service` 保持所选卡的射频开启，移动数据打开时等待注册稳定后拨号。`e5-cellular.path` 应用设置变更，`e5-cellular.timer` 在系统醒着时每约两分钟检查承载，并在掉线后清理 SIPA 路由和 DNS、重试连接。漫游拨号受所选卡的设置控制。

APN 可以手填。留空时，服务优先使用基带报告的初始 EPS APN，再用 SIM 的归属运营商标识查内置表。`JetFi Mobile`（`45412`）匹配 `cmhk`，联通测试卡（`46006`）匹配 `3gnet`。漫游时用 SIM 的归属标识查表。缺少匹配时保留注册状态，日志提示手动填写 APN。

充电启动修复后，联通卡曾在 `46001` 上从 `home` 转为 `roaming`，原数据承载随即断开。排查时对照所选卡的 AT 端口和 `CEREG`、`C5GREG` 注册状态，结合 `journalctl -b -u e5-baseband -u ModemManager -u e5-cellular` 判断是哪一路报了漫游。

Jetfi 启动时曾停在仅限紧急呼叫。服务会重新请求自动选网并等注册稳定。实机在 SIM 2、移动数据开启、漫游开启和 APN 留空的状态下重启，自动注册到中国移动 `46000`，以 `cmhk` 拨号，绑定 `sipa_eth8` 请求 HTTPS 返回 200。

### 双卡漫游实测

测试 eSIM 下载后保留在第 2 槽并处于启用状态。下载使用电脑经 USB SSH 临时转发至指定 SM-DP+，由 LPA 验证服务器主机名和 GSMA CI 证书。漫游流量测试使用 E5 自身的蜂窝链路。

停止 ModemManager 后用 `rmmod sipc_wwan` 卸载单个模块，以 `modprobe sipc_wwan card=1 tx_gap_ms=50` 切到第 2 槽，重触发 `sipa_eth*` 的 udev 规则后启动 ModemManager。换槽后若 `CPIN?` 返回 SIM 未插入，实际设备通过第 2 槽的 `AT+SPACTCARD=1;+SFUN=2` 重新上电，`CPIN?` 转为 READY，再以 `AT+SPACTCARD=1;+SFUN=4` 启动协议栈。

`mmcli -m any --simple-connect="apn=iboots,ip-type=ipv4,allow-roaming=yes"` 返回已连接，在中国移动 LTE（46000）注册为 `roaming`。将承载返回的 IPv4 地址和 DNS 应用到 `sipa_eth8`，并绑定该网卡请求百度和 example.com，两者均返回 HTTPS 200。接口实测接收 18,383 字节，发送 5,075 字节。随后拆除第 2 槽测试承载，切回 `card=0`，联通 `3gnet` 经 `sipa_eth0` 再次返回 HTTPS 200。USB SSH 始终可用。

## USB 与系统挂起

eMMC 实机的 RTC 能在系统运行时触发闹钟。USB NCM 接着电脑时，`s2idle` 在 `64a00000.usb` 返回 `-EBUSY`，内核日志出现 `Abort PM suspend in device mode!!`。USB 重新枚举后 SSH 与联通数据恢复。

USB 低功耗候选启用了 `CONFIG_MUSB_SPRD_LOWPOWER`。在设备树缺少低功耗所需时钟或寄存器定义时，驱动沿用原有的挂起条件。候选在独立分支通过现有 `build.yml` 的 `verify_image=true` 构建，镜像和启动包的 SHA-256 校验通过，构建产物的内核配置包含低功耗选项。完整内核、模块和镜像沿用该工作流，面板包及小型辅助工具可本地构建。当前可靠的远程恢复通道只有 USB NCM，候选等待有独立恢复通道的真机试启动。挂起恢复和电池供电下的整机深睡功耗待实测。 [USB 低功耗镜像构建](https://github.com/a8ec29b/rongyueE5-armbian/actions/runs/51225513286)
