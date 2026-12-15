---
title: Keel
description: Installez le contrôleur de mise à jour des images Kubernetes Keel avec Alchemy.
section: providers
order: 181
type: how-to
slug: provider-keel
locale: fr
install:
  packages:
    [
      "@krak-stack/registry",
      "alchemy@2.0.0-beta.88",
      "@alchemy.run/kubernetes@2.0.0-beta.88",
      "effect@^4.2.0",
    ]
  registryItem: provider-keel
  imports: { "@/lib/providers/keel": "@krak-stack/registry/providers/keel" }
---

# Keel

Utilisez `Keel` pour installer le contrôleur de mise à jour des images
[Keel](https://keel.sh/). Le constructeur utilise la version `v1.2.2`
du chart Helm officiel.

<!-- service-setup -->

Enregistrez `Kubernetes.providers()` dans la pile. L’exemple interroge le
registre d’images toutes les deux minutes sans exposer de service webhook
ni activer la mise à jour des versions Helm. Pour activer cette vérification
sur une charge de travail, ajoutez les annotations `keel.sh/policy` et
`keel.sh/trigger: poll`.

Le chart ne fournit ni CRD ni schéma de valeurs Helm. `KeelValuesSchema`
valide les paramètres de vérification périodique, les options d’activation
du fournisseur Helm et du service, ainsi que le sélecteur de nœuds. Les
autres options sont transmises sans validation. Consultez les
[valeurs officielles](https://github.com/keel-hq/keel/blob/keel-v1.2.2/chart/keel/values.yaml)
pour connaître toutes les options et leurs valeurs par défaut.
