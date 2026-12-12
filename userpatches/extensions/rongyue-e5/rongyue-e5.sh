# SPDX-License-Identifier: MIT

function kernel_copy_extra_sources__rongyue_e5_check_port() {
	local -a patches=("${USERPATCHES_PATH}"/kernel/rongyue-e5/*.patch)
	git -C "${kernel_work_dir}" apply --check "${patches[0]}" ||
		exit_with_error "The E5 port needs a rebase for ${KERNELBRANCH}"
}

function custom_kernel_config__rongyue_e5() {
	# The bootloader supplies the vendor DT and decompresses the generic ramdisk.
	if [[ -f .config ]]; then
		grep -qx 'CONFIG_CMDLINE_FORCE=y' .config &&
			grep -qx 'CONFIG_MMC_SDHCI_SPRD=y' .config &&
			grep -qx 'CONFIG_RD_LZ4=y' .config &&
			grep -qx 'CONFIG_EXT4_FS=y' .config ||
			exit_with_error "Missing LK or microSD boot configuration"
	fi
}

function post_family_tweaks_bsp__rongyue_e5() {
	cp -a "${USERPATCHES_PATH}/overlay/bsp-cli/." "${destination}/"
}

function pre_umount_final_image__rongyue_e5_export_lk_payload() {
	local release="${IMAGE_INSTALLED_KERNEL_VERSION}"
	install -Dm644 "$MOUNT/usr/share/rongyue-e5/rongyue-e5.sources" "$MOUNT/etc/apt/sources.list.d/rongyue-e5.sources"
	install -m644 "${MOUNT}/boot/vmlinuz-${release}" "${DESTIMG}/${version}.Image"
	install -m644 "${MOUNT}/boot/initrd.img-${release}" "${DESTIMG}/${version}.initrd.lz4"
}
