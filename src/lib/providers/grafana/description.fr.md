# Grafana

Utilisez `Grafana` pour déployer une instance autonome à partir du chart OCI `12.7.3`. L’exemple utilise un Service interne au cluster et ne crée pas d’Ingress public.

<!-- service-setup -->

Grafana ne fournit pas de système de stockage pour les métriques ou les journaux. Configurez `datasources` pour connecter vos propres sources et activez la persistance si les modifications doivent survivre au remplacement d’un pod. Pour un mot de passe administrateur géré séparément, utilisez `admin.existingSecret` plutôt que d’inscrire les identifiants dans les valeurs Helm.

Ce chart ne publie pas de schéma pour ses valeurs. Consultez les [valeurs du chart épinglé (en anglais)](https://github.com/grafana-community/helm-charts/blob/grafana-12.7.3/charts/grafana/values.yaml) pour les options disponibles.
