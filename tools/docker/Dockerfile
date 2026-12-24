FROM ubuntu:26.04
# Armbian passes hexadecimal device numbers when creating loop partitions.
RUN apt-get update && apt-get install -y --no-install-recommends \
    apt-utils ca-certificates curl git gnu-coreutils gpg mmdebstrap python3 xz-utils \
    && ln -s /usr/bin/gnumknod /usr/local/bin/mknod \
    && rm -rf /var/lib/apt/lists/*
