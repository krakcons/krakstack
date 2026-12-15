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
