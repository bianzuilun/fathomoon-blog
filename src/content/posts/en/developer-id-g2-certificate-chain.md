---
title: "Developer ID Certificate Not Trusted on macOS: Checking the G2 Chain"
description: A Developer ID Application signing failure on macOS, from matching the certificate to its CSR to verifying and importing Apple’s G2 intermediate.
pubDate: "2026-12-10T23:22:00+08:00"
tags:
  - macOS
  - App Releases
  - Engineering
draft: false
lang: en
---

I was signing a Mac installer. Xcode showed me as Admin, although Apple’s developer site confirmed I was the Account Holder for the same team. I issued a Developer ID Application certificate on the website, but Keychain Access wouldn’t import it, and I got a “not trusted” warning. The same `.cer` imported from Terminal and matched a private key, but macOS still reported **zero valid signing identities**. Adding Apple’s Developer ID G2 intermediate brought that count to one.

I didn’t establish why Xcode displayed a different role or why the dialog failed. What I could verify was that the original certificate imported from Terminal and passed macOS code-signing validation once the intermediate was available.

## Match the `.cer` to the CSR

Replace the filenames below with your certificate signing request (CSR) and the certificate downloaded from Apple. Run these in macOS’s default zsh shell:

```zsh
set -o pipefail
openssl req -in request.certSigningRequest -noout -pubkey | shasum -a 256
openssl x509 -inform DER -in developerID_application.cer -noout -pubkey | shasum -a 256
```

If both commands succeed and the digests match, the certificate has the same public key as the CSR. This check doesn’t read the private key or prove it’s still on this Mac. Import the certificate into the login keychain and see whether macOS can pair it with a key:

```zsh
kc="$HOME/Library/Keychains/login.keychain-db"
security import developerID_application.cer -k "$kc"
security find-identity -p codesigning "$kc"
```

If the company certificate shows up under `Matching identities` but not `Valid identities only`, macOS has a pair but hasn’t validated it for signing. If there’s no matching identity at all, check for the original private key on the Mac where you generated the CSR.

## Verify G2 before importing it

Read the certificate’s issuer:

```zsh
openssl x509 -inform DER -in developerID_application.cer -noout -issuer
```

Mine showed `Developer ID Certification Authority` with organizational unit `G2`. If yours does too, download **Developer ID - G2** (`DeveloperIDG2CA.cer`) under **Apple Intermediate Certificates** on [Apple’s certificate authority page](https://www.apple.com/certificateauthority/). The G2 root and the Worldwide Developer Relations (WWDR) certificates aren’t the missing intermediate here.

Give macOS both certificates to verify together. `-L` keeps it from fetching missing certificates over the network. The `&&` only runs the import if verification succeeds. Use the `kc` variable from the previous block:

```zsh
security verify-cert -c developerID_application.cer -c DeveloperIDG2CA.cer -p codeSign -L &&
  security import DeveloperIDG2CA.cer -k "$kc"
security find-identity -v -p codesigning "$kc"
```

The last command should list the expected company signing identity. Leave the system trust settings alone; there’s no need to select Always Trust.

I signed a disposable test file to make sure I could use the private key and obtain Apple’s secure timestamp. Then I signed the Mac app and DMG. That verified signing; notarization still needed its own result from Apple.

Apple documentation: [Developer ID intermediate certificate](https://developer.apple.com/support/developer-id-intermediate-certificate/) · [Create a Developer ID certificate](https://developer.apple.com/help/account/certificates/create-developer-id-certificates/) · [Signing and notarization](https://developer.apple.com/documentation/security/notarizing-macos-software-before-distribution/)
