# cert-manager

Use `CertManager` to install chart `v1.21.0`, or `CertManagerV1212` for `v1.21.2`. Choose one per cluster. The example enables the chart’s CRDs and declares a namespaced `Issuer` for self-signed test certificates. It does not establish trust in clients.

<!-- service-setup -->

Use `Certificate` to request a certificate from an issuer. Set `issuerRef` to the issuer’s name and `secretName` to the Kubernetes Secret that will receive the certificate and private key. An `Issuer` must be in the same namespace as the `Certificate`.

The `Issuer` and `Certificate` bindings target `cert-manager.io/v1` and are generated from the `v1.21.0` CRDs. See the [generated reference](https://github.com/krakcons/krakstack/blob/main/src/lib/providers/cert-manager/reference.generated.md) for chart values and resource fields.
