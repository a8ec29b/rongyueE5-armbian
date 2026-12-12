# 荣悦 E5 microSD 安装

准备一台已解锁且可通过 ADB 取得 root 的荣悦 E5、一张 microSD 卡，以及装有 Python 3 和 Android Platform-Tools 的电脑。确认 Android 可正常启动，并备份原厂固件与重要数据。这套启动方式使用原厂 LK 和原厂设备树，要求 Linux 槽的 \x60vendor_boot\x60、\x60init_boot\x60、\x60dtbo\x60 等原厂组件和正在运行的 Android 固件匹配。

1. 从同一个月度发布下载 \x60Armbian-rongyue-e5.img.xz\x60、\x60rongyue-e5-boot.tar.xz\x60 和 \x60SHA256SUMS\x60。用 \x60sha256sum --ignore-missing -c SHA256SUMS\x60 校验，确认这两个文件都报告成功。
2. 将镜像写入整张 microSD 卡。以下命令会覆盖 \x60/dev/sdX\x60 上的全部数据。先用 \x60lsblk\x60 核对设备并卸载卡上的所有分区。
   
   \x60\x60\x60sh
   xz -dc Armbian-rongyue-e5.img.xz |
       pkexec dd of=/dev/sdX bs=4M iflag=fullblock conv=fsync status=progress
   \x60\x60\x60
3. 将 microSD 卡插入 E5，在正常运行的原厂 Android 中连接 ADB，解包并准备一次 Linux 试启动。
   
   \x60\x60\x60sh
   tar -xf rongyue-e5-boot.tar.xz
   ./e5-boot flash-trial Image initrd.lz4 --backup e5-original-boot
   adb reboot
   \x60\x60\x60
   
   多台设备连接时，将 \x60--serial 序列号\x60 传给 \x60e5-boot\x60，并使用匹配的 \x60adb -s 序列号 reboot\x60。工具先备份非活动槽的 \x60boot\x60 和 \x60misc\x60 中的 A/B 控制块，只写非活动槽的 \x60boot\x60，校验回读后才写入一次试启动标记。
4. 内核从标签为 \x60rongyue-e5\x60 的 ext4 分区挂载系统。首次登录可尝试 USB NCM 上的 \x60ssh root\x60192.168.19.1\x60，或使用串口 \x60ttyS1,115200\x60。Armbian 初次登录使用 \x60root\x60 和 \x601234\x60，随后要求改密并创建普通用户。USB 网卡、屏幕和触控仍待实机验证。

试启动沿用 E5 上游的 A/B 逻辑。Android 槽保持可启动，Linux 槽有两次启动机会，且镜像没有将试启动标记为成功的服务。启动失败或需要立即返回时，在 fastboot 选择原 Android 槽（例如原槽为 A 时执行 \x60fastboot set_active a\x60），然后重启。回到原 Android 槽后，如需恢复原有 A/B 布局，使用备份的非活动槽 \x60boot_?.img\x60 恢复对应分区。\x60misc-control.bin\x60 是原始 32 字节记录备份。

对于已有原厂 \x60boot\x60 分区完整备份的用户，可以在离线电脑上生成 LK 启动镜像。

\x60\x60\x60sh
./e5-boot pack stock-boot.img Image initrd.lz4 armbian-boot.img
\x60\x60\x60

发布待 E5 实机验证。目前未提供原厂 WCN 固件、基带或 ADSP 用户空间。蜂窝、Wi‑Fi、蓝牙及音频的可用性取决于后续固件接入和实机验证。
