#!/usr/bin/env bash
# Membangun ulang public/wasm (Miri + pustaka standar) dari sumber resmi Rust.
#
#   alat/miri/bangun.sh [folder kerja]
#
# Butuh rustup dan ±10 GB ruang kosong; dengan 4 inti prosesnya sekitar 15 menit.
# Untuk naik versi: ganti VERSI, HASH, dan TANGGAL (lihat `rustc +VERSI -vV`), lalu
# betulkan wasi.patch kalau ada bagian yang tidak cocok lagi. Setelah itu naikkan
# juga VERSI di src/lib/cache-wasm.ts supaya browser membuang compiler lama.
set -euo pipefail

VERSI=1.100.1
HASH=20ddd01716a87c0fcf06ae4752d85a4abc15bcdf
TANGGAL=2026-11-25

sini=$(cd "$(dirname "$0")" && pwd)
tujuan=$(cd "$sini/../../public/wasm" && pwd)
kerja=${1:-$(mktemp -d)}
mkdir -p "$kerja"
kerja=$(cd "$kerja" && pwd)
cd "$kerja"

rustup toolchain install "$VERSI" --profile minimal --component rust-src --target wasm32-wasip1
export RUSTUP_TOOLCHAIN=$VERSI
# Rustc hanya bisa dibangun dengan fitur nightly; ini membukanya di compiler stabil.
export RUSTC_BOOTSTRAP=1

if [ ! -d sumber ]; then
  arsip=rustc-$VERSI-src.tar.xz
  curl -fO "https://static.rust-lang.org/dist/$arsip"
  curl -fsS "https://static.rust-lang.org/dist/$arsip.sha256" | sha256sum -c
  mkdir sumber.baru
  tar xf "$arsip" -C sumber.baru --strip-components=1 \
    --exclude="rustc-$VERSI-src/src/llvm-project" --exclude="rustc-$VERSI-src/src/gcc"
  patch -d sumber.baru -p1 < "$sini/wasi.patch"
  mv sumber.baru sumber
fi

echo "== 1/3 Miri ke WebAssembly"
(
  cd sumber
  # Versi ini ikut tertulis di metadata, jadi harus sama persis dengan rustc yang
  # membangun sysroot di langkah 2.
  export CFG_RELEASE=$VERSI CFG_RELEASE_CHANNEL=stable CFG_VERSION="$VERSI (${HASH:0:9} $TANGGAL)"
  export CFG_VER_HASH=$HASH CFG_VER_DATE=$TANGGAL CFG_COMPILER_HOST_TRIPLE=x86_64-unknown-linux-gnu
  export CFG_LIBDIR_RELATIVE=lib RUSTC_INSTALL_BINDIR=bin CFG_DEFAULT_CODEGEN_BACKEND=dummy
  export DOC_RUST_LANG_ORG_CHANNEL=https://doc.rust-lang.org/stable
  export RUSTFLAGS="-Awarnings -Zunstable-options --check-cfg=cfg(bootstrap)"
  CARGO_TARGET_DIR=$kerja/target-miri cargo rustc --offline --release --target wasm32-wasip1 \
    -p miri --bin miri --no-default-features --features stack-cache \
    -- -Clink-arg=-zstack-size=67108864 -Clink-arg=--stack-first
)

echo "== 2/3 Pustaka standar dengan MIR lengkap"
rm -rf library target-std
cp -r "$(rustc --print sysroot)/lib/rustlib/src/rust/library" library
(
  cd library
  # Daftar flag ini mengikuti MIRI_DEFAULT_ARGS di sumber/src/tools/miri/src/lib.rs.
  export RUSTFLAGS="-Awarnings -Aexplicit_builtin_cfgs_in_flags --cfg=miri -Zalways-encode-mir \
-Zextra-const-ub-checks -Zmir-preserve-ub -Zmir-opt-level=0 \
-Zmir-enable-passes=-CheckAlignment,-CheckNull,-CheckEnums,-ReferencePropagation,-GVN \
-Cdebug-assertions=off -Coverflow-checks=on -Zforce-unstable-if-unmarked \
--remap-path-prefix=$PWD=/rustc/$HASH/library"
  __CARGO_DEFAULT_LIB_METADATA=mirisysroot CARGO_TARGET_DIR=$kerja/target-std \
    cargo build --release --target x86_64-unknown-linux-gnu -p sysroot --features panic-unwind,backtrace
)

echo "== 3/3 Menyalin ke public/wasm"
rm -f "$tujuan"/sysroot/*.gz
gzip -9 -n -c target-miri/wasm32-wasip1/release/miri.wasm > "$tujuan/miri.wasm.gz"
find target-std/x86_64-unknown-linux-gnu/release/build -name '*.rlib' | while read -r f; do
  gzip -9 -n -c "$f" > "$tujuan/sysroot/$(basename "$f").gz"
done
(cd "$tujuan/sysroot" && ls | node -e '
  const nama = require("fs").readFileSync(0, "utf8").trim().split("\n")
  process.stdout.write(JSON.stringify(nama))') > "$tujuan/sysroot.json"
du -sh "$tujuan"
