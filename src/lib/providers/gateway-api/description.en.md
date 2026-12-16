# Gateway API

These bindings are generated from the Gateway API `v1.5.1` standard CRDs. They create resources, but do not install the CRDs or a Gateway controller. Install a compatible controller and the [Gateway API CRDs](https://gateway-api.sigs.k8s.io/guides/getting-started/) before applying the example.

<!-- service-setup -->

The example expects a `Gateway` named `public` and a Service named `web` on port `8080`, both in the `apps` namespace. The selected Gateway listener must accept the route.

Use `HTTPRoute` for `v1` and `HTTPRouteV1beta1` for `v1beta1`. If a route refers to a backend in another namespace, declare a `ReferenceGrant` in the backend’s namespace. `ReferenceGrant` targets `v1beta1`; `ReferenceGrantV1` targets `v1`. Choose a version your cluster serves. See the [generated reference](https://github.com/krakcons/krakstack/blob/main/src/lib/providers/gateway-api/reference.generated.md).
