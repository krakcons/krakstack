# Metrics Server

Utilisez `MetricsServer` pour installer le chart `3.13.1`. Il expose l’utilisation récente du processeur et de la mémoire pour `kubectl top` et la mise à l’échelle automatique fondée sur les ressources. Il ne conserve pas l’historique des métriques.

<!-- service-setup -->

Avant l’installation, vérifiez si votre distribution Kubernetes fournit déjà Metrics Server. Après le déploiement, exécutez `kubectl top nodes` pour vérifier que l’API de métriques répond. L’exemple laisse la vérification TLS des kubelets activée.

Le chart ne fournit ni constructeurs de ressources personnalisées ni schéma pour ses valeurs. Consultez les [valeurs du chart épinglé (en anglais)](https://github.com/kubernetes-sigs/metrics-server/blob/metrics-server-helm-chart-3.13.1/charts/metrics-server/values.yaml) pour les options de configuration.
