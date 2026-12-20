---
title: "macOS Developer ID 证书不受信任：我补上了 G2 中间证书"
description: 一次 Developer ID Application 签名排障：分清导入失败、公钥不匹配和证书链缺失，验证后再导入 Apple 的 G2 中间证书。
pubDate: "2026-12-10T23:22:00+08:00"
tags:
  - macOS
  - 应用发行
  - 工程实践
draft: false
lang: zh
---

给 Mac 安装包签名时，Xcode 把我显示为 Admin，Apple 网页却确认我是同一团队的 Account Holder。我在开发者网页签发了 Developer ID Application 证书，但钥匙串界面导入不成功，还遇到了「不受信任」。后来用命令行导入了原来的 `.cer`，证书和私钥配上了，**有效签名身份还是 0 个**。补上 Apple 的 Developer ID G2 中间证书后，才变成 1 个。

我没查明 Xcode 为什么显示不同的角色，也没查明钥匙串界面为何导入失败。能复现的是：同一张证书可以用命令行导入，补齐证书链后才通过 macOS 的签名验证。

## 先确认 `.cer` 和 CSR 是一对

把下面的示例文件名换成自己生成的证书签名请求（CSR）和 Apple 下载的证书。在 macOS 默认的 zsh 里运行：

```zsh
set -o pipefail
openssl req -in request.certSigningRequest -noout -pubkey | shasum -a 256
openssl x509 -inform DER -in developerID_application.cer -noout -pubkey | shasum -a 256
```

两条命令都成功，且摘要相同，说明证书中的公钥和 CSR 一致。这个检查不读私钥，也不能证明私钥还在这台 Mac 上。接着导入登录钥匙串，再看系统能不能配出签名身份：

```zsh
kc="$HOME/Library/Keychains/login.keychain-db"
security import developerID_application.cer -k "$kc"
security find-identity -p codesigning "$kc"
```

如果公司证书出现在 `Matching identities`，却不在 `Valid identities only`，就可以把「找不到对应私钥」和「签名验证没通过」分开查。若压根没有匹配项，先回生成 CSR 的那台 Mac 查原来的私钥。

## 验证 G2，再导入

查看证书的签发者：

```zsh
openssl x509 -inform DER -in developerID_application.cer -noout -issuer
```

我这张的签发者是 `Developer ID Certification Authority`，组织单位是 `G2`。如果你的也是，从 [Apple 证书颁发机构页面](https://www.apple.com/certificateauthority/) 的 **Apple Intermediate Certificates** 一栏下载 **Developer ID - G2**（`DeveloperIDG2CA.cer`）。不要选同样写着 G2 的根证书，也不用卸载 WWDR 证书，它们不是这里缺的那一环。

把公司证书和刚下载的中间证书一起交给 macOS 验证。`-L` 让它不从网络补取证书；下面的 `&&` 确保验证通过后才导入。沿用上一段的 `kc`：

```zsh
security verify-cert -c developerID_application.cer -c DeveloperIDG2CA.cer -p codeSign -L &&
  security import DeveloperIDG2CA.cer -k "$kc"
security find-identity -v -p codesigning "$kc"
```

最后一条应当列出你预期的公司签名身份。保持系统默认信任即可，不要用「始终信任」把报错盖掉。

我又签了一个临时测试文件，确认能调用私钥、加上 Apple 的安全时间戳，再给 Mac App 和 DMG 签名。到这里确认的是**能签名**；DMG 是否通过公证，还要看 Apple 的公证结果。

Apple 文档：[Developer ID 中间证书](https://developer.apple.com/support/developer-id-intermediate-certificate/) · [创建 Developer ID 证书](https://developer.apple.com/help/account/certificates/create-developer-id-certificates/) · [签名与公证](https://developer.apple.com/documentation/security/notarizing-macos-software-before-distribution/)
