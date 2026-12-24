# 荣悦 E5 摄像头

目前的相机分支通过 UMS9621 的 CSI 和 DCAM 提供两个 V4L2 输入。前摄 SC201MCS 模式为 1600×1200 BGGR10，后摄 GC5035 模式为 2592×1944 GRBG10，每像素均占两个字节。SP5508 和 C2599 可通过诊断模块识别。ISP 调色和 JPEG 仍待移植。

Enceka 在 Android 上验证过前摄 1600×1200 和后摄 2592×1944 的 JPEG 拍照。该实现依赖 Android HAL 的私有 ioctl 和厂商缓冲区接口。Armbian 原型采用参考代码里的 CSI、DCAM 寄存器配置和开关时序，通过 Linux V4L2 输出原始帧。[Enceka 的相机修复](https://github.com/Enceka/kernel_sprd_ums9158/commit/e04e4e0354d4)

前摄 SC201CS 模式表来自 Ingenic 的 GPLv2 驱动。原厂配置将同一芯片 ID 的前摄命名为 SC201MCS。[SC201CS 模式表](https://github.com/OpenIPC/openingenic/blob/76f277f300fb5f87f251e6dda8b63e04d9bba918/kernel/sensors/t31/sc201cs/sc201cs.c)

GC5035 驱动沿用了 Nicola Fiorillo 的 2592×1944 模式、曝光和测试图控件。E5 采用原厂 24 MHz 时钟配置与 0x49 PLL 倍频值。[GC5035 驱动来源](https://github.com/sleeply4cat/aupad-linux/tree/13a818781fc1c86c54b13c3502e8ef47d96dcda2)

## 实机验证步骤

用 GitHub Actions 构建与设备内核匹配的模块。使用独立模块产物时，把 `.ko` 放到设备的同一临时目录，以 root 身份从该目录运行。

```sh
insmod ./rongyue-e5-camera-probe.ko
dmesg | grep rongyue-e5-camera-probe
rmmod rongyue_e5_camera_probe
```

原厂配置的候选型号如下。设备树中的 `0x20` 和 `0x5a` 是槽位地址。

| 槽位 | 型号 | 7 位 I²C 地址 | 芯片 ID |
| --- | --- | --- | --- |
| 后摄 | GC5035 | `0x3f` | `0x5035` |
| 后摄 | SP5508 | `0x3c` | `0x5508` |
| 前摄 | SC201MCS | `0x32` | `0xeb2c` |
| 前摄 | C2599 | `0x36` | `0x020e` |

识别到 SC201MCS 或 GC5035 后，可尝试加载对应的传感器和采集模块。对独立模块产物，先加载系统内核包自带的媒体依赖，再加载试验模块。

```sh
modprobe v4l2-async
modprobe videobuf2-v4l2
insmod ./v4l2-cci.ko
insmod ./videobuf2-dma-contig.ko
insmod ./sc201cs-e5.ko   # SC201MCS
insmod ./gc5035-e5.ko    # GC5035
insmod ./ums9621-dcam.ko
v4l2-ctl --list-devices
```

用 `v4l2-ctl --list-devices` 找到 E5 相机设备。输入 0 为前摄，输入 1 为后摄。前摄每帧为 3,840,000 字节。

```sh
v4l2-ctl -d /dev/video0 --set-input=0 --stream-mmap=2 --stream-skip=3 --stream-count=1 --stream-to=front.bg10
```

GC5035 每帧为 10,077,696 字节。后摄全分辨率采集使用设备树的 64 MiB CMA 池，需要安装启用该池的完整内核包。可以开启测试图验证传输，随后将测试图关闭。

```sh
v4l2-ctl -d /dev/video0 --set-input=1 --set-ctrl=test_pattern=1
v4l2-ctl -d /dev/video0 --stream-mmap=2 --stream-skip=3 --stream-count=1 --stream-to=rear-test.ba10
v4l2-ctl -d /dev/video0 --set-ctrl=test_pattern=0
```

当前实机已验证 Linux 能打开 CAMSYS 电源域。修正总线时钟顺序后，诊断代码能走到后摄 I²C 读取，GC5035 地址返回 I/O 错误。诊断模块旧版随后在释放 regulator 资源时触发内核异常。资源生命周期和候选型号时序已在代码中修正，最新版芯片识别与 RAW 采集仍需要在手机上验证。
