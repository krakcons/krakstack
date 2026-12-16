# Traefik

Utilisez `Traefik` pour installer le chart `41.1.0`. L’exemple utilise un Service interne au cluster ; choisissez un type de Service et configurez les points d’entrée adaptés à votre cluster avant d’exposer le trafic.

<!-- service-setup -->

Utilisez `Middleware` pour déclarer une ressource `traefik.io/v1alpha1` après l’installation des CRD de Traefik. La déclaration ne suffit pas à l’appliquer : référencez le middleware depuis une route et activez le fournisseur de CRD Kubernetes dans Traefik.

Le fournisseur expose les valeurs Helm typées et la CRD `Middleware`. Pour les routes Gateway API, consultez le [fournisseur Gateway API](/docs/provider-gateway-api). Consultez la [référence générée (en anglais)](https://github.com/krakcons/krakstack/blob/main/src/lib/providers/traefik/reference.generated.md) pour les options du chart et les champs du middleware.
