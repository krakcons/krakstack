# Gateway API

Ces constructeurs sont générés à partir des CRD standard de Gateway API `v1.5.1`. Ils créent des ressources, mais n’installent ni les CRD ni le contrôleur Gateway. Installez un contrôleur compatible et les [CRD de Gateway API](https://gateway-api.sigs.k8s.io/guides/getting-started/) avant d’appliquer l’exemple.

<!-- service-setup -->

L’exemple suppose qu’un `Gateway` nommé `public` et un Service nommé `web` sur le port `8080` existent dans l’espace de noms `apps`. Le point d’écoute du Gateway doit accepter la route.

Utilisez `HTTPRoute` pour `v1` et `HTTPRouteV1beta1` pour `v1beta1`. Si une route cible un service dans un autre espace de noms, déclarez un `ReferenceGrant` dans l’espace de noms du service. `ReferenceGrant` cible `v1beta1` et `ReferenceGrantV1` cible `v1`. Choisissez une version servie par votre cluster. Consultez la [référence générée (en anglais)](https://github.com/krakcons/krakstack/blob/main/src/lib/providers/gateway-api/reference.generated.md).
