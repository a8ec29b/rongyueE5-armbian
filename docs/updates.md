# APT 更新

镜像保留 Debian 软件源，板级包使用该仓库的签名 Release。

```text
https://github.com/a8ec29b/rongyueE5-armbian/releases/download/apt
```

镜像已预装归档密钥及 `/etc/apt/sources.list.d/rongyue-e5.sources`。安装板级 BSP 包的其它系统，可以将 `/usr/share/rongyue-e5/rongyue-e5.sources` 复制到这个位置。归档公钥指纹为 `4EBADF96539BBD5AE2A69E2512C292FF13C86BCC`。

```sh
pkexec apt-get update
pkexec apt-get install --only-upgrade armbian-bsp-cli-rongyue-e5-edge
```

## 更新 LK 加载的内核

APT 将内核和模块升级到当前运行的 TF 或 eMMC 根文件系统。LK 继续从 eMMC 的 Linux 槽读取启动镜像，所以更新内核后，要在重启进入新版 Armbian 前用匹配的新内核与 initramfs 重建该槽的启动镜像。升级前保留可启动的 Android 槽和 microSD 卡备份。

```sh
pkexec apt-get install --only-upgrade linux-image-edge-rongyue-e5
ls /boot/vmlinuz-*-edge-rongyue-e5 /boot/initrd.img-*-edge-rongyue-e5
```

从 `/boot` 导出同一版本的 `vmlinuz-<版本>-edge-rongyue-e5` 和 `initrd.img-<版本>-edge-rongyue-e5`。回到 Android，使用上次发行包的 `e5-boot flash-trial`，以这两个文件作为内核与 initramfs 输入，并为本次操作指定新的备份目录。内核与 initramfs 的版本必须和 microSD 卡上安装的模块一致。

对于 eMMC 安装，从运行中的 Armbian 导出内核与 initramfs，在电脑上用原厂槽备份执行 `e5-boot pack --storage emmc`，再从 fastboot 将生成的镜像刷到已确认的 Linux 槽。内置根分区和启动槽的配置应与首次安装保持一致。
