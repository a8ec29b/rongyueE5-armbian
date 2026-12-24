# 荣悦 E5 摄像头

荣悦 E5 通过 UMS9621 的 CSI 和 DCAM 提供两个 V4L2 输入。本次实机读到前摄 C2599（`0x020e`）和后摄 SP5508（`0x5508`）。前摄模式为 1600×1200，后摄传感器模式为 2592×1944。两枚传感器输出 `BA10`（GRBG Bayer），每个像素占两个小端字节，样本位于低十位。应用可以在用户空间转换为 RGB 或 JPEG。

Enceka 在 Android 上验证过前摄 1600×1200 和后摄 2592×1944 的 JPEG 拍照。该实现依赖 Android HAL 的私有 ioctl 和厂商缓冲区接口。Armbian 原型采用参考代码里的 CSI、DCAM 寄存器配置和开关时序，通过 Linux V4L2 输出原始帧。[Enceka 的相机修复](https://github.com/Enceka/kernel_sprd_ums9158/commit/e04e4e0354d4)

前摄 SC201CS 模式表来自 Ingenic 的 GPLv2 驱动。原厂配置将同一芯片 ID 的前摄命名为 SC201MCS。[SC201CS 模式表](https://github.com/OpenIPC/openingenic/blob/76f277f300fb5f87f251e6dda8b63e04d9bba918/kernel/sensors/t31/sc201cs/sc201cs.c)

GC5035 驱动沿用了 Nicola Fiorillo 的 2592×1944 模式、曝光和测试图控件。E5 采用原厂 24 MHz 时钟配置与 0x49 PLL 倍频值。[GC5035 驱动来源](https://github.com/sleeply4cat/aupad-linux/tree/13a818781fc1c86c54b13c3502e8ef47d96dcda2)

C2599 和 SP5508 使用本机原厂相机配置中的 24 MHz 传感器模式。SP5508 的黑帧测试图控制参考了 Nokia C100 的公开内核。[SP5508 测试图参考](https://github.com/HMD-OSS-Archive/android_kernel_nokia_c100/blob/c40936d1a8d28fd0a44f3bf46537d5934a5c4ff8/drivers/misc/mediatek/imgsensor/src/mt6761/camera_project/V590AE/v1/sp5508_dd_v590_mipi_raw/sp5508_dd_v590_mipi_raw_Sensor.c#L1480)

## 加载驱动

使用配套内核和 BSP 软件包时，开机自动加载实机识别的 C2599、SP5508 传感器和 DCAM 驱动。udev 为采集节点创建 `/dev/e5-camera`，`video` 组可访问。输入 1 为后摄，可用于信息屏的 eSIM 扫码。手动加载时以 root 执行以下命令，`v4l2-ctl` 由 `v4l-utils` 提供。

```sh
modprobe rongyue-e5-slot-sensors
modprobe ums9621-dcam
v4l2-ctl --list-devices
```

如果需要确认传感器型号，先卸载采集和传感器模块，然后运行探测模块。使用独立模块产物时，把匹配设备内核的 `.ko` 放到同一目录，从该目录执行以下命令。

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

按识别结果选择传感器模块，再加载采集模块。对独立模块产物，先加载系统内核包自带的媒体依赖，再加载试验模块。

```sh
modprobe v4l2-async
modprobe videobuf2-v4l2
modprobe videobuf2-memops
insmod ./v4l2-cci.ko
insmod ./videobuf2-dma-contig.ko
insmod ./rongyue-e5-slot-sensors.ko   # C2599 和 SP5508
insmod ./ums9621-dcam.ko
v4l2-ctl --list-devices
```

如果读到 SC201MCS 或 GC5035，在加载 `ums9621-dcam` 前另加载 `sc201cs-e5.ko` 或 `gc5035-e5.ko`。

## 采集

用 `v4l2-ctl --list-devices` 找到 E5 相机设备。输入 0 为前摄，输入 1 为后摄。前摄每帧为 3,840,000 字节。

```sh
v4l2-ctl -d /dev/video0 --set-input=0 --stream-mmap=2 --stream-skip=3 --stream-count=1 --stream-to=front.raw
```

后摄 2592×1944 模式每帧为 10,077,696 字节，使用启用 64 MiB CMA 池的内核。用 `--set-fmt-video=width=2592,height=1944,pixelformat=BA10` 选取这个模式。也可以输出 1280×960 裁剪帧，每帧 2,457,600 字节。以下命令用裁剪输出采集 SP5508 的黑帧测试图。

```sh
v4l2-ctl -d /dev/video0 --set-input=1
v4l2-ctl -d /dev/video0 --set-fmt-video=width=1280,height=960,pixelformat=BA10 --set-ctrl=test_pattern=1
v4l2-ctl -d /dev/video0 --stream-mmap=2 --stream-count=4 --stream-to=rear-test.raw
v4l2-ctl -d /dev/video0 --set-ctrl=test_pattern=0
```

## 画面方向

C2599 和 SP5508 通过只读的 `camera_orientation` 和 `camera_sensor_rotation` 控件报告位置及安装角度。切换输入后读取相应控件，以手机正常竖持的方向为基准。在用户空间将 Bayer 转成 RGB，再按控件报告的角度逆时针旋转。

| 输入 | 位置 | 竖屏旋转 |
| --- | --- | --- |
| 0 | 前置 C2599 | 逆时针 90° |
| 1 | 后置 SP5508 | 顺时针 90°（逆时针 270°） |

应用可以在旋转之后对前摄预览应用水平镜像。保存的 RAW 保留传感器行列顺序。

## CSI 彩条诊断

卸载采集模块后，在加载时传入 `csi_test_pattern=1`，使用 CSI 内部彩条检查 DCAM 和 DMA。

```sh
rmmod ums9621_dcam
insmod ./ums9621-dcam.ko csi_test_pattern=1
v4l2-ctl -d /dev/video0 --set-input=0 --stream-mmap=2 --stream-count=4 --stream-to=csi-bars.raw
rmmod ums9621_dcam
insmod ./ums9621-dcam.ko
```

实机从 CSI 内部彩条连续采到四帧 1600×1200 RAW10，每帧 3,840,000 字节，按 GRBG 排列可还原红、绿、蓝彩条。

## 真机结果

相机电源域重新上电后，MCLK 的硬件分频值可回到 0，时钟框架仍报告先前配置的 24 MHz。开流前重写分频后，前摄实拍和后摄传输均恢复。连续采集使用参考驱动的 DCAM 连续模式。

在同一台手机上验证了前摄 1600×1200 实拍、后摄 1280×960 裁剪，以及带 64 MiB CMA 内核下的后摄 2592×1944 实拍和黑帧。每张全尺寸后摄 RAW 为 10,077,696 字节。
