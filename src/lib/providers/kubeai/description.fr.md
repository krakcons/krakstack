# KubeAI

Utilisez `KubeAi` pour installer le contrôleur à partir du chart `0.23.4`. L’exemple installe le contrôleur et ses CRD sans déployer de modèle.

<!-- service-setup -->

Une fois le contrôleur installé, déclarez un modèle individuel avec `Model` ou installez des modèles avec `KubeAiModels`, qui utilise le chart distinct `models`, lui aussi épinglé à `0.23.4`. Ne gérez pas le même objet Kubernetes `Model` des deux façons. Choisissez un profil de ressources compatible avec les nœuds de votre cluster.

Aucun des deux charts ne publie de schéma pour ses valeurs. Pour un `Model` autonome, utilisez `ModelSpec` pour le typage et `ModelSpecSchema` pour valider une spécification concrète. Consultez la [référence générée (en anglais)](https://github.com/krakcons/krakstack/blob/main/src/lib/providers/kubeai/reference.generated.md).
