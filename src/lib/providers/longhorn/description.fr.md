# Longhorn

Utilisez `Longhorn` pour installer la version `1.12.0` du chart Helm et
`RecurringJob` pour planifier les sauvegardes. Enregistrez
`Kubernetes.providers()` : aucune couche de fournisseur distincte n'est requise.

<!-- service-setup -->

Configurez une destination de sauvegarde et associez le groupe de la tâche
aux volumes à sauvegarder. Si Helm gère déjà la tâche via `extraObjects`,
ne déclarez pas le même objet comme `RecurringJob` autonome sans prévoir
le transfert de sa gestion.

Le module couvre toutes les CRD proposées par cette version du chart,
dont `Volume`, `BackupTarget` et `Setting`. Pour `Setting`, utilisez
`fields: { value }` : la CRD place `value` à la racine du manifeste.
`LonghornValuesSchema` valide les options courantes de persistance et de
destination de sauvegarde. Les autres options sont transmises telles quelles.
Consultez les [valeurs officielles](https://github.com/longhorn/longhorn/blob/v1.12.0/chart/values.yaml).
