---
slug: hint
path: /docs/hint
title: Indication contextuelle
description: Aide intégrée déclenchée par un champ, une ampoule, le clavier ou le toucher.
order: 4
locale: fr
section: components
type: reference
createdAt: "2026-12-03"
updatedAt: "2026-12-03"
---

# Indication contextuelle

Le texte complémentaire est initialement masqué à côté d’une ampoule. Survolez le champ ou l’ampoule, sélectionnez-les au clavier ou touchez l’ampoule pour l’afficher. L’espace du texte reste réservé : son apparition ne déplace pas le formulaire. Sur petit écran, l’aide se place sous le champ.

## Installation

```sh
bunx shadcn@latest add @krak-stack/hint
```

Export : `@krak-stack/registry/hint`.

## Utilisation

```tsx
import { Hint } from "@/components/ui/hint";

<Hint content={m.summary_help()} triggerLabel={m.summary_help_label()}>
  {({ descriptionId }) => (
    <div>
      <label htmlFor="summary">{m.summary()}</label>
      <textarea id="summary" aria-describedby={descriptionId} />
    </div>
  )}
</Hint>;
```

Omettez les enfants pour une indication avec icône seulement. La fonction de rendu des enfants associe les contrôles à la description permanente. Ajoutez `descriptionId` aux identifiants `aria-describedby` existants sans remplacer les erreurs ou les autres aides.

## Interaction et accessibilité

Le survol et le focus dans le composant affichent le texte. Passer sur le texte le garde visible. Cliquer ou toucher l’ampoule fixe l’affichage ; un second clic, la sortie du focus, une pression à l’extérieur ou Échap le ferme. Échap ne déplace pas le focus et ne bloque pas les événements clavier du champ. Revenir avec le pointeur ou le clavier affiche de nouveau l’aide.

L’ampoule est un bouton sans soumission avec un `triggerLabel` traduit obligatoire. `content` est du texte traduit sans liens ni contrôles interactifs. Son identifiant stable reste disponible pour `aria-describedby` même lorsque le CSS masque le texte. L’icône est décorative. Les instructions obligatoires, erreurs et avertissements doivent rester visibles. Les contrôles dans un portail conservent leur propre gestion du focus ; l’indication ne les modifie pas.

## Personnalisation

L’ampoule pleine prend la couleur principale du thème lorsque le texte d’aide est visible et retrouve sa couleur atténuée à la fermeture. L’icône est aussi exportée sous le nom `SolidLightbulb` ([Font Awesome Free 5.15.2](https://fontawesome.com), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).

`className` cible la racine. `classNames` expose `target`, `aside`, `trigger`, `icon` et `content`. Utilisez `classNames.trigger` pour modifier la couleur de l’ampoule ou la propriété `icon` pour remplacer l’icône.

Les emplacements stables sont `hint`, `hint-target`, `hint-aside`, `hint-trigger`, `hint-icon` et `hint-content`. La racine, le bouton et le contenu exposent `data-state="open"` ou `"closed"`. Préservez la visibilité conditionnelle du contenu et l’indicateur de focus du bouton.

```tsx
<Hint
  content={m.summary_help()}
  triggerLabel={m.summary_help_label()}
  className="profile-hint"
  classNames={{
    aside: "profile-hint-aside",
    trigger: "profile-hint-trigger",
    icon: "profile-hint-icon",
    content: "profile-hint-content",
  }}
/>
```

Conservez l’apparence de marque dans les composants ou le CSS de l’application. Ne modifiez pas les fichiers installés du registre. Cette aide est intégrée à la page, pas une infobulle flottante ; aucune dépendance supplémentaire n’est nécessaire.
