# OpenTelemetry

Utilisez `OpenTelemetryGateway` pour déployer un Collector autonome à partir du chart `0.165.0`. L’exemple utilise le mode `deployment`. Configurez les récepteurs, les pipelines et les exportateurs dans `config` avant d’envoyer des données de télémétrie de production.

<!-- service-setup -->

Pour gérer les collecteurs comme des ressources personnalisées, installez plutôt `OpenTelemetryOperator` (chart `0.124.1`), puis déclarez un `OpenTelemetryCollector` (`v1beta1`) une fois sa CRD disponible. N’utilisez `OpenTelemetryCollectorV1alpha1` que si votre cluster sert cette version et que vous avez besoin de sa spécification. Avant d’installer l’opérateur, vérifiez les paramètres de certificat du webhook d’admission dans son chart.

Ces constructeurs déploient l’infrastructure ; le [service OpenTelemetry](/docs/service-opentelemetry) configure la télémétrie dans l’application. Consultez la [référence générée (en anglais)](https://github.com/krakcons/krakstack/blob/main/src/lib/providers/opentelemetry/reference.generated.md) pour les valeurs Helm et les champs du Collector.
