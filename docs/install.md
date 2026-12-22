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
