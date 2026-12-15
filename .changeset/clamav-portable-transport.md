---
"@krak-stack/registry": patch
---

Use Effect sockets for ClamAV. Supply `ClamAVTransport` to `ClamAV.layer` or `ClamAV.layerWith` using your server's TCP connector (`BunSocket.makeNet` or `NodeSocket.makeNet`). `ClamAV.layerTest` is unchanged.
