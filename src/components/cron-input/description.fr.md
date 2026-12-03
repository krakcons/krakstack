---
slug: cron-input
path: /docs/cron-input
title: Champ cron
description: Modifier des règles récurrentes et prévisualiser les exécutions selon le fuseau.
order: 4
locale: fr
section: components
type: reference
createdAt: "2026-11-10"
updatedAt: "2026-12-02"
---

# Champ cron

Un champ cron contrôlé et compact avec espacement automatique, syntaxe restreinte et validation par champ. Saisissez directement l’expression, sans menus déroulants. L’application conserve la planification, les autorisations, la persistance et l’exécution des tâches.

Les trois boutons d’exemple de cette page appartiennent **uniquement à la documentation**, en dehors du composant réutilisable. L’application peut composer ses propres raccourcis si nécessaire.

**Prochaines exécutions** reste dans le composant sous une forme repliable et compacte : la première date figure à côté du libellé. Développez la section pour voir les cinq exécutions et le fuseau. Sous le champ, seul l’ordre des éléments apparaît, sans légende syntaxique dense.

Les deux versions utilisent le module `Cron` intégré à Effect pour analyser les expressions et calculer les prochaines exécutions.

Fournissez une `Date` explicite et stable dans `referenceTime`, idéalement issue du chargeur de l’application. Les exécutions sont strictement postérieures à cet instant. Modifiez-le pour actualiser la prévisualisation ; le composant ne possède pas d’horloge. `timeZone` est un identifiant IANA explicite. Composez Timezone Select à l’extérieur si l’utilisateur peut le modifier. `label`, `disabled` et `name` sont facultatifs.

## Sémantique

Saisissez des chiffres et `*`, `/`, `-`, `,`, avec des espaces entre les cinq champs. Les espaces répétés ou collés sont normalisés sans déplacer le curseur en fin de texte. Les lettres, ponctuations non prises en charge, sixièmes champs, opérateurs incorrects et valeurs hors limites sont refusés, sans conversion silencieuse. La minute `61`, l’heure `24` et le pas `*/0` sont refusés. La saisie et le collage utilisent la même validation Effect Schema.

Le champ actif peut être incomplet : `*/` peut devenir `*/15` et `5-1` peut devenir `5-15`. Un champ incomplet doit être terminé avant de passer au suivant. Les opérateurs peuvent être modifiés au milieu de l’expression sans perdre la position du curseur. Effacez tout pour recommencer. `name` soumet le brouillon ; l’application doit refuser les brouillons incomplets avant persistance. `CronDraftSchema` valide la saisie en cours, pas une règle complète faisant autorité. `formatCronDraft(text, cursor?)` expose cette politique et renvoie `null` si la modification est refusée.

Les champs sont la minute (0–59), l’heure (0–23), le jour du mois (1–31), le mois (1–12) et le jour de la semaine (0–7, dimanche 0 ou 7). Effect prend en charge les listes, les plages et les pas. La saisie utilise uniquement des mois et jours numériques, mais les alias fournis par l’application, comme `MON`, peuvent être prévisualisés. Les expressions à six champs, les macros et les extensions comme `L` et `#` ne sont pas prises en charge. Lorsque les deux champs de jour sont restreints, un seul doit correspondre, sauf si l’un commence par `*` (par exemple `*/2`) : dans ce cas, les deux doivent correspondre.

Les tâches quotidiennes suivent le décalage local. Effect décale les heures inexistantes de la durée du saut et choisit par défaut la première occurrence des heures répétées. Appliquez les mêmes règles côté serveur et validez de nouveau les expressions enregistrées. Les expressions, fuseaux et dates invalides, ainsi que les règles sans prochaine exécution trouvée, affichent une erreur de prévisualisation sans modifier la valeur contrôlée.

`getCronPreview(expression, timeZone, referenceTime, count?)` renvoie des dates ou `null`. `count` vaut cinq par défaut et accepte les entiers de 1 à 20. Traduisez les libellés de l’application avec Paraglide. Les contrôles intégrés suivent le fournisseur ou la prop `locale` en anglais/français.
