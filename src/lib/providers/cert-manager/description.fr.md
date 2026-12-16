# cert-manager

Utilisez `CertManager` pour installer le chart `v1.21.0`, ou `CertManagerV1212` pour la version `v1.21.2`. Choisissez une seule version par cluster. L’exemple active les CRD du chart et déclare un `Issuer` dans un espace de noms pour émettre des certificats de test autosignés. Ces certificats ne sont pas approuvés automatiquement par les clients.

<!-- service-setup -->

Utilisez `Certificate` pour demander un certificat à un émetteur. Indiquez le nom de l’émetteur dans `issuerRef` et celui du Secret Kubernetes qui recevra le certificat et la clé privée dans `secretName`. Un `Issuer` doit se trouver dans le même espace de noms que le `Certificate`.

Les constructeurs `Issuer` et `Certificate` ciblent `cert-manager.io/v1` et sont générés à partir des CRD de la version `v1.21.0`. Consultez la [référence générée (en anglais)](https://github.com/krakcons/krakstack/blob/main/src/lib/providers/cert-manager/reference.generated.md) pour les valeurs Helm et les champs des ressources.
