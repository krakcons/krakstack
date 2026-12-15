---
slug: clamav
locale: fr
title: "ClamAV"
description: "Analysez les fichiers non fiables côté serveur avec le client Effect autonome pour ClamAV."
order: 66
section: "services"
createdAt: "2026-11-26T00:00:00.000Z"
updatedAt: "2026-11-25"
install:
  registryItem: clamav
  packages: ["@krak-stack/registry", "effect@^4.2.0"]
  imports: {"@/services/clamav": "@krak-stack/registry/clamav"}
---

# ClamAV

Utilisez `@krak-stack/registry/clamav` pour analyser des fichiers depuis un serveur ou un worker. Le client fonctionne sans Assets, PostgreSQL ni moteur de workflows. Il envoie les octets à un [socket privé de `clamd`](https://docs.clamav.net/manual/Usage/ClamdProtocol.html#instream), et non à une API HTTP. Le démon n'a pas besoin d'accéder au stockage objet.

## Connecter un service côté serveur

Exécutez `clamd` sur un réseau privé et autorisez uniquement les serveurs ou workers qui doivent analyser les fichiers à s'y connecter. Renseignez `CLAMAV_HOST` avec le nom d'hôte privé du démon et `CLAMAV_PORT` si le port diffère de `3310`. Le socket TCP de ClamAV ne fournit ni authentification ni chiffrement. Ne l'exposez pas publiquement et ne l'appelez pas depuis un navigateur.



En production, fournissez la couche une seule fois au serveur ou au worker pour que les appels partagent sa limite de concurrence. Fournissez `ClamAVTransport` avec `BunSocket.makeNet` de `@effect/platform-bun` ou `NodeSocket.makeNet` de `@effect/platform-node`. Le service d’analyse ne choisit pas d’environnement d’exécution. Utilisez `ClamAV.layerWith({ host, port })` pour une configuration explicite ou `ClamAV.layerTest({ scan, ping })` pour injecter le comportement des tests.

## Interpréter les résultats et les erreurs

| Résultat | Signification |
| --- | --- |
| `Clean` | Le démon n'a rien détecté. Cela ne garantit ni l'innocuité du fichier ni l'inspection de tous les objets incorporés. |
| `Detected` | Le démon a signalé une détection et renvoyé une `signature`. Ne publiez pas le fichier. |
| `Unscannable` | Le fichier est vide, dépasse la limite du client ou le démon a signalé une limite de taille ou d'analyse, ou un chiffrement reconnu. Gardez le fichier privé. |
| `ClamAVError` | L'analyse n'a pas renvoyé de résultat exploitable. Motifs : `Unavailable`, `Timeout`, `InvalidReply` ou `ScanFailed`. Ne considérez jamais une erreur comme `Clean`. |

Le client accepte des fichiers de **1 octet à 100 Mio**, avec deux analyses simultanées par couche et un délai maximal de 60 secondes par requête au démon. Le démon peut imposer des limites plus strictes. `ping()` vérifie que le démon répond, pas que ses signatures sont à jour ni que l'analyse est complète.

Le client ne gère ni la quarantaine, ni les nouvelles tentatives, ni la suppression, ni la publication. Gardez les fichiers privés jusqu'à ce que votre politique autorise leur publication et ne publiez que les octets analysés. Pour les téléversements présignés et les nouvelles tentatives durables, utilisez le [workflow d'analyse d'Assets](/docs/assets#analyser-les-fichiers-avant-publication).
