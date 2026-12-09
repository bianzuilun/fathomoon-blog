---
title: "A Windows Installer in a Mac App: Vibe Coding Test Notes"
description: Release checks for a PDF tool, a browser and a clipboard app, plus a measured change in memory use when splitting a 48-page PDF.
pubDate: "2026-12-10T04:41:14+08:00"
tags:
  - Vibe Coding
  - Testing
  - App Releases
  - Engineering
draft: false
lang: en
---

The PDF tool opened on macOS. On the OCR page, the one-click install button pointed to a Windows installer. On non-Windows builds, that action is disabled and the page shows setup instructions.

## Click Merge, then open the result

The same tool tried to save settings beside its executable once packaged. On macOS it now writes to the user's Application Support directory. The explicit environment override still works, and the other platforms keep their old paths.

The merge test clicks Start, waits for the background task, then reopens the output to check the page count and order. A separate test checked CLI and GUI startup in a self-contained Mac development bundle. That bundle was ad-hoc signed; the Android build produced an unsigned AAB. Neither was ready to upload. For direct Mac distribution, see [Apple’s signing and notarization guide](https://developer.apple.com/documentation/security/notarizing-macos-software-before-distribution/).

## Let people read the policy first

An Android browser needed two changes to its first-run flow. The policy had to be readable before acceptance, and incoming links and restored pages had to wait for the user's decision. The JVM and build checks in that record did not cover consent on a device.

A generic privacy URL showed the site's 404 template. For a store link, open the page and check the app it covers, what happens to its data, the operator and the contact details. A draft in the repo can't serve that link.

## Read the package metadata

A clipboard app was meant to support macOS 13, but the standalone SwiftPM binary also reported 13.0 in its Mach-O SDK field. After archiving against an explicit SDK, both architectures showed the same result: the minimum OS stayed at 13, and the SDK field matched the toolchain. The sandbox build leaves out Accessibility-based keystroke injection. The capture, search and restore tests used a disposable pasteboard; they did not exercise live permission prompts in other apps.

One Gradle download failure came from a stale machine proxy. A per-build override or an isolated Gradle home fixed the problem without changing application code or global settings.

## Splitting a 48-page PDF

The splitter used to encode every single-page PDF in memory before writing the first file. It now encodes, writes and releases one page at a time. In three paired runs on the same synthetic 48-page PDF, macOS `time -l` measured median peak RSS of 36.5 MB before and 21.8 MB after, about 40% lower. Both versions wrote 48 readable files with the same total byte count.

The sample repeats one fixed image. The test did not measure export time or UI responsiveness. The working PDF backend stayed in place: changing it still needs separate checks for layout conversion, Chinese text layers and OCR composition, plus a license review for the dependencies that actually ship.
