---
slug: support-dialog
path: /docs/support-dialog
title: Soutien
description: Recueillir des signalements de bogues et des demandes de soutien sans imposer de service d’envoi.
order: 4
locale: fr
section: components
type: reference
createdAt: "2026-11-23"
updatedAt: "2026-11-26"
---

# Soutien

Affichez `SupportPage` sur votre route de soutien pour inclure un titre, une description et le formulaire. Utilisez `SupportForm` seul si vous souhaitez une mise en page personnalisée. Les utilisateurs peuvent sélectionner ou coller jusqu’à trois captures d’écran PNG, JPEG ou WebP de 5 Mio chacune. Votre application choisit le mode d’envoi.

```tsx
import { SupportPage } from "@/components/support";

<SupportPage
  defaultReplyEmail={user?.email}
  supportEmail="support@krakconsultants.com"
  onSubmit={sendSupportRequest}
/>;
```

Les points d’entrée npm sont `@krak-stack/registry/support/react` et `@krak-stack/registry/support/html`. L’adresse de réponse est facultative : on peut la saisir, la modifier ou l’effacer. Utilisez `askForReplyEmail` pour la rendre obligatoire ou `askForReplyEmail={false}` pour masquer le champ. `supportEmail` ajoute un lien courriel sous le formulaire sans définir la destination des demandes.

Les textes sont fournis en français et en anglais. Le formulaire suit la langue de `KrakstackProvider`, sauf si vous précisez `locale`. Pour personnaliser certains textes, utilisez par exemple `messages={{ fr: { title: "Contacter le soutien" } }}`.

## Partager les propriétés entre les composants

Définissez un objet commun avec `satisfies SupportFormProps` pour utiliser les mêmes textes, le même lien courriel et la même fonction d’envoi dans la page, le formulaire et la boîte de dialogue. Placez-le dans un module partagé si les composants se trouvent sur des routes différentes.

```tsx
import {
  SupportDialog,
  SupportForm,
  SupportPage,
  type SupportFormProps,
} from "@krak-stack/registry/support/react";

const supportProps = {
  supportEmail: "support@krakconsultants.com",
  onSubmit: sendSupportRequest,
  messages: {
    en: { title: "Contact support" },
    fr: { title: "Contacter le soutien" },
  },
} satisfies SupportFormProps;

// Choisissez le composant adapté à chaque emplacement.
<SupportPage {...supportProps} />;
<SupportForm {...supportProps} />;
<SupportDialog {...supportProps} />;
```

Passez d’abord les propriétés communes, puis celles qui dépendent du contexte. Par exemple, passez `defaultReplyEmail={user?.email}` si l’utilisateur est connecté et `errorDetails` uniquement lorsque vous ouvrez la boîte de dialogue depuis une page d’erreur. La propriété `trigger` est propre à `SupportDialog`.

## Commentaires sur une page d’erreur

Utilisez `SupportDialog` avec la propriété `renderFeedback` d’`ErrorComponent`. La case à cocher joint les mêmes détails que la page propose de copier. L’utilisateur peut la décocher pour ne pas les joindre.

```tsx
<ErrorComponent
  {...errorProps}
  renderFeedback={(errorDetails) => (
    <SupportDialog
      {...supportProps}
      trigger={<Button variant="outline">Commentaires</Button>}
      errorDetails={errorDetails}
    />
  )}
/>;
```

## Traiter l’envoi

`onSubmit` reçoit `{ message, attachments, replyEmail?, errorDetails? }`, où `attachments` est une liste d’objets `File`. Résolvez la promesse lorsque la demande est acceptée ou signalez une erreur pour conserver le brouillon. Ne traitez pas l’adresse de réponse comme une preuve d’identité.

Utilisez des données multipart pour envoyer les fichiers. Appliquez des limites côté serveur, validez les données avec `SupportRequestSchema` et vérifiez le contenu réel des images. Gardez les identifiants d’accès et le choix du destinataire côté serveur. N’incluez pas les demandes dans la télémétrie et ne transmettez que des diagnostics qui peuvent être communiqués.
