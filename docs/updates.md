# APT 更新

镜像保留 Debian 软件源，板级包使用该仓库的签名 Release。

\x60\x60\x60text
https://github.com/a8ec29b/rongyueE5-armbian/releases/download/apt
\x60\x60\x60

镜像已预装归档密钥及 \x60/etc/apt/sources.list.d/rongyue-e5.sources\x60。安装板级 BSP 包的其它系统，可以将 \x60/usr/share/rongyue-e5/rongyue-e5.sources\x60 复制到这个位置。归档公钥指纹为 \x604EBADF96539BBD5AE2A69E2512C292FF13C86BCC\x60。

\x60\x60\x60sh
pkexec apt-get update
pkexec apt-get install --only-upgrade armbian-bsp-cli-rongyue-e5-edge
\x60\x60\x60

## 更新 LK 加载的内核

APT 将内核和模块升级到 microSD 卡。LK 继续从 eMMC 的 Linux 槽读取启动镜像，所以更新内核后，要在重启进入新版 Armbian 前用匹配的新内核与 initramfs 重建该槽的启动镜像。升级前保留可启动的 Android 槽和 microSD 卡备份。

\x60\x60\x60sh
pkexec apt-get install --only-upgrade linux-image-edge-rongyue-e5
ls /boot/vmlinuz-*-edge-rongyue-e5 /boot/initrd.img-*-edge-rongyue-e5
\x60\x60\x60

从 \x60/boot\x60 导出同一版本的 \x60vmlinuz-<版本>-edge-rongyue-e5\x60 和 \x60initrd.img-<版本>-edge-rongyue-e5\x60。回到 Android，使用上次发行包的 \x60e5-boot flash-trial\x60，以这两个文件作为内核与 initramfs 输入，并为本次操作指定新的备份目录。内核与 initramfs 的版本必须和 microSD 卡上安装的模块一致。
