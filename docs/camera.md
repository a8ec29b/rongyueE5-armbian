# 荣悦 E5 摄像头

目前的相机分支提供传感器识别模块和前摄 V4L2 采集原型。原型通过 UMS9621 的 CSI 和 DCAM 写出 1600×1200、每像素占两个字节的 Bayer RAW10。后摄已有识别路径，后摄取帧、ISP 调色和 JPEG 仍待移植。

Enceka 在 Android 上验证过前摄 1600×1200 和后摄 2592×1944 的 JPEG 拍照。该实现依赖 Android HAL 的私有 ioctl 和厂商缓冲区接口。Armbian 原型采用参考代码里的 CSI、DCAM 寄存器配置和开关时序，通过 Linux V4L2 输出原始帧。[Enceka 的相机修复](https://github.com/Enceka/kernel_sprd_ums9158/commit/e04e4e0354d4)

前摄 SC201CS 模式表来自 Ingenic 的 GPLv2 驱动。原厂配置将同一芯片 ID 的前摄命名为 SC201MCS。[SC201CS 模式表](https://github.com/OpenIPC/openingenic/blob/76f277f300fb5f87f251e6dda8b63e04d9bba918/kernel/sensors/t31/sc201cs/sc201cs.c)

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

识别到前摄为 SC201MCS 后，可尝试加载采集模块。对于独立模块产物，先加载系统内核包自带的媒体依赖，再加载试验模块。

```sh
modprobe v4l2-async
modprobe videobuf2-v4l2
insmod ./v4l2-cci.ko
insmod ./videobuf2-dma-contig.ko
insmod ./sc201cs-e5.ko
insmod ./ums9621-dcam.ko
v4l2-ctl --list-devices
```

用 `v4l2-ctl --list-devices` 返回的前摄节点替换下列命令中的设备路径。成功时每帧应为 3,840,000 字节。

```sh
v4l2-ctl -d /dev/video0 --stream-mmap=2 --stream-skip=3 --stream-count=1 --stream-to=front.bg10
```

当前实机已验证 Linux 能打开 CAMSYS 电源域。修正总线时钟顺序后，诊断代码能走到后摄 I²C 读取，GC5035 地址返回 I/O 错误。诊断模块旧版随后在释放 regulator 资源时触发内核异常。资源生命周期和候选型号时序已在代码中修正，最新版芯片识别与 RAW 采集仍需要在手机上验证。
