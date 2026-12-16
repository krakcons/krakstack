# Traefik

Use `Traefik` to install chart `41.1.0`. The example uses a cluster-internal Service; choose a Service type and configure entry points for your cluster before exposing traffic.

<!-- service-setup -->

Use `Middleware` to declare a `traefik.io/v1alpha1` resource after the Traefik CRDs are installed. Declaring middleware does not attach it to a route: configure the route to reference it and enable the Kubernetes CRD provider in Traefik.

The binding exposes typed Helm values and the `Middleware` CRD. For Gateway API routes, see the separate [Gateway API provider](/docs/provider-gateway-api). See the [generated reference](https://github.com/krakcons/krakstack/blob/main/src/lib/providers/traefik/reference.generated.md) for chart options and middleware fields.
