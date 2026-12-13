#!/usr/bin/env python3
"""
Standalone Android APK Builder for مغامرة الحروف العربية (Arabic Alphabet Adventure).
Uses standard Android SDK tools (aapt2, javac, d8, zipalign, apksigner) to bundle
the built Vite/React PWA (`dist/`) into a 100% offline, signed, Android 7-16 compliant APK.
"""
import os
import shutil
import subprocess
import sys
import zipfile
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DIST_DIR = os.path.join(ROOT, "dist")
ANDROID_DIR = os.path.join(ROOT, "android")
BUILD_DIR = os.path.join(ANDROID_DIR, "build")
OUT_DIR = os.path.join(ANDROID_DIR, "dist")
OUT_APK = os.path.join(OUT_DIR, "arabic-alphabet-adventure-v1.0.0.apk")

ANDROID_JAR = os.environ.get(
    "ANDROID_JAR", "/data/data/com.termux/files/home/android-36/android.jar"
)
KEYSTORE = os.environ.get(
    "KEYSTORE_PATH", "/data/data/com.termux/files/home/debug.keystore"
)
KEYSTORE_PASS = os.environ.get("KEYSTORE_PASS", "android")
KEY_ALIAS = os.environ.get("KEY_ALIAS", "androiddebugkey")


def run(cmd, cwd=ROOT):
    print("+", " ".join(cmd))
    subprocess.run(cmd, cwd=cwd, check=True)


def ensure_keystore():
    if os.path.exists(KEYSTORE):
        return
    os.makedirs(os.path.dirname(KEYSTORE), exist_ok=True)
    run([
        "keytool", "-genkeypair", "-v",
        "-keystore", KEYSTORE,
        "-storepass", KEYSTORE_PASS,
        "-keypass", KEYSTORE_PASS,
        "-alias", KEY_ALIAS,
        "-keyalg", "RSA", "-keysize", "2048", "-validity", "10000",
        "-dname", "CN=Arabic Alphabet Adventure,O=Educational Games,C=SA",
    ])


def generate_mipmap_icons():
    src_icon = os.path.join(ROOT, "public", "icons", "icon-512.png")
    img = Image.open(src_icon).convert("RGBA")
    densities = {
        "mipmap-mdpi": 48,
        "mipmap-hdpi": 72,
        "mipmap-xhdpi": 96,
        "mipmap-xxhdpi": 144,
        "mipmap-xxxhdpi": 192,
    }
    for folder, size in densities.items():
        out_folder = os.path.join(ANDROID_DIR, "res", folder)
        os.makedirs(out_folder, exist_ok=True)
        resized = img.resize((size, size), Image.Resampling.LANCZOS)
        resized.save(os.path.join(out_folder, "ic_launcher.png"))


def main():
    if not os.path.isdir(DIST_DIR):
        print("dist/ missing; running npm run build first...")
        run(["npm", "run", "build"])

    if not os.path.exists(ANDROID_JAR):
        print(f"Error: ANDROID_JAR not found at {ANDROID_JAR}", file=sys.stderr)
        sys.exit(1)

    ensure_keystore()
    generate_mipmap_icons()

    if os.path.exists(BUILD_DIR):
        shutil.rmtree(BUILD_DIR)
    os.makedirs(BUILD_DIR, exist_ok=True)
    os.makedirs(OUT_DIR, exist_ok=True)

    # Copy Vite dist/ into android/build/assets/www/
    assets_dir = os.path.join(BUILD_DIR, "assets")
    www_dir = os.path.join(assets_dir, "www")
    shutil.copytree(DIST_DIR, www_dir)

    # 1. Compile Android resources with aapt2
    compiled_zip = os.path.join(BUILD_DIR, "compiled_res.zip")
    run([
        "aapt2", "compile",
        "--dir", os.path.join(ANDROID_DIR, "res"),
        "-o", compiled_zip,
    ])

    # 2. Link resources + AndroidManifest + assets into base_res.apk and generate R.java
    gen_dir = os.path.join(BUILD_DIR, "gen")
    os.makedirs(gen_dir, exist_ok=True)
    base_res_apk = os.path.join(BUILD_DIR, "base_res.apk")
    run([
        "aapt2", "link",
        "-I", ANDROID_JAR,
        "--manifest", os.path.join(ANDROID_DIR, "AndroidManifest.xml"),
        "--java", gen_dir,
        "-A", assets_dir,
        "-0", "mp3",
        "-0", "woff2",
        "-0", "png",
        "-o", base_res_apk,
        compiled_zip,
    ])

    # 3. Compile Java sources (R.java + MainActivity.java)
    classes_dir = os.path.join(BUILD_DIR, "classes")
    os.makedirs(classes_dir, exist_ok=True)
    java_files = [
        os.path.join(ANDROID_DIR, "src", "com", "arabicalphabet", "adventure", "MainActivity.java"),
        os.path.join(gen_dir, "com", "arabicalphabet", "adventure", "R.java"),
    ]
    run([
        "javac",
        "-source", "11", "-target", "11",
        "-cp", ANDROID_JAR,
        "-d", classes_dir,
        *java_files,
    ])

    # 4. Convert .class files into classes.dex via d8
    dex_dir = os.path.join(BUILD_DIR, "dex")
    os.makedirs(dex_dir, exist_ok=True)
    class_files = []
    for r, _, files in os.walk(classes_dir):
        for f in files:
            if f.endswith(".class"):
                class_files.append(os.path.join(r, f))
    run([
        "d8",
        "--min-api", "24",
        "--lib", ANDROID_JAR,
        "--output", dex_dir,
        *class_files,
    ])

    # 5. Repackage APK ensuring resources.arsc & media are ZIP_STORED (uncompressed)
    unaligned_apk = os.path.join(BUILD_DIR, "unaligned.apk")
    with zipfile.ZipFile(base_res_apk, "r") as src, zipfile.ZipFile(unaligned_apk, "w") as dst:
        for info in src.infolist():
            data = src.read(info.filename)
            no_compress = (
                info.filename == "resources.arsc"
                or info.filename.endswith((".mp3", ".png", ".woff2"))
            )
            comp = zipfile.ZIP_STORED if no_compress else zipfile.ZIP_DEFLATED
            dst.writestr(info.filename, data, compress_type=comp)
        with open(os.path.join(dex_dir, "classes.dex"), "rb") as f:
            dst.writestr("classes.dex", f.read(), compress_type=zipfile.ZIP_DEFLATED)

    # 6. Align with zipalign (-p for 4-byte page alignment on Android 11+)
    aligned_apk = os.path.join(BUILD_DIR, "aligned.apk")
    run(["zipalign", "-p", "-f", "4", unaligned_apk, aligned_apk])

    # 7. Sign with apksigner (v1 + v2 + v3)
    run([
        "apksigner", "sign",
        "--ks", KEYSTORE,
        "--ks-pass", f"pass:{KEYSTORE_PASS}",
        "--key-pass", f"pass:{KEYSTORE_PASS}",
        "--ks-key-alias", KEY_ALIAS,
        "--out", OUT_APK,
        aligned_apk,
    ])

    # 8. Verify signature and manifest metadata
    run(["apksigner", "verify", "--verbose", OUT_APK])
    print(f"\nSUCCESS: Built signed APK at {OUT_APK} ({os.path.getsize(OUT_APK)} bytes)")


if __name__ == "__main__":
    main()
