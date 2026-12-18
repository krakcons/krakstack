---
"@krak-stack/registry": patch
---

Generate QR codes with a shared local encoder for React and Effect UI HTML, removing the `qrcode-generator` dependency from the registry package and source installs.

Import `encode`, `encodeText`, or the `QRCode` Effect service from `@krak-stack/registry/qr-code` to generate a QR matrix for a custom renderer.

Text with non-ASCII characters declares its UTF-8 encoding for QR readers and supports up to 2,952 bytes. ASCII text and raw bytes still support up to 2,953 bytes.
