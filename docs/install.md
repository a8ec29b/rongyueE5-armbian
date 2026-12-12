# 荣悦 E5 microSD 安装

准备一台已解锁且可通过 ADB 取得 root 的荣悦 E5、一张 microSD 卡，以及装有 Python 3 和 Android Platform-Tools 的电脑。确认 Android 可正常启动，并备份原厂固件与重要数据。这套启动方式使用原厂 LK 和原厂设备树，要求 Linux 槽的 `vendor_boot`、`init_boot`、`dtbo` 等原厂组件和正在运行的 Android 固件匹配。

1. 从同一个月度发布下载 `Armbian-rongyue-e5.img.xz`、`rongyue-e5-boot.tar.xz` 和 `SHA256SUMS`。用 `sha256sum --ignore-missing -c SHA256SUMS` 校验，确认这两个文件都报告成功。
2. 将镜像写入整张 microSD 卡。以下命令会覆盖 `/dev/sdX` 上的全部数据。先用 `lsblk` 核对设备并卸载卡上的所有分区。
   
   ```sh
   xz -dc Armbian-rongyue-e5.img.xz |
       pkexec dd of=/dev/sdX bs=4M iflag=fullblock conv=fsync status=progress
   ```
3. 将 microSD 卡插入 E5，在正常运行的原厂 Android 中连接 ADB，解包并准备一次 Linux 试启动。
   
   ```sh
   tar -xf rongyue-e5-boot.tar.xz
   ./e5-boot flash-trial Image initrd.lz4 --backup e5-original-boot
   adb reboot
   ```
   
   多台设备连接时，将 `--serial 序列号` 传给 `e5-boot`，并使用匹配的 `adb -s 序列号 reboot`。工具先备份非活动槽的 `boot` 和 `misc` 中的 A/B 控制块，只写非活动槽的 `boot`，校验回读后才写入一次试启动标记。
4. 内核从标签为 `rongyue-e5` 的 ext4 分区挂载系统。首次登录可尝试 USB NCM 上的 `ssh root@192.168.19.1`，或使用串口 `ttyS1,115200`。Armbian 初次登录使用 `root` 和 `1234`，随后要求改密并创建普通用户。USB 网卡、屏幕和触控仍待实机验证。

试启动沿用 E5 上游的 A/B 逻辑。Android 槽保持可启动，Linux 槽有两次启动机会，且镜像没有将试启动标记为成功的服务。启动失败或需要立即返回时，在 fastboot 选择原 Android 槽（例如原槽为 A 时执行 `fastboot set_active a`），然后重启。回到原 Android 槽后，如需恢复原有 A/B 布局，使用备份的非活动槽 `boot_?.img` 恢复对应分区。`misc-control.bin` 是原始 32 字节记录备份。

对于已有原厂 `boot` 分区完整备份的用户，可以在离线电脑上生成 LK 启动镜像。

```sh
./e5-boot pack stock-boot.img Image initrd.lz4 armbian-boot.img
```

发布待 E5 实机验证。目前未提供原厂 WCN 固件、基带或 ADSP 用户空间。蜂窝、Wi‑Fi、蓝牙及音频的可用性取决于后续固件接入和实机验证。
