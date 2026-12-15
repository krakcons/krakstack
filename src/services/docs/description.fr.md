# Docs

Écrivez le Markdown dans `public/content/<locale>/<slug>.md`. Ajoutez `DocsApiGroup` à l’API principale de l’application et enregistrez `Docs.apiHandlers` avec `HttpApiBuilder.group`. Fournissez `Docs.layer({ contentDir })` aux gestionnaires. Les points d’accès Docs apparaîtront dans la référence Scalar de l’application. Utilisez le moteur de rendu React ou Effect UI HTML.

Pour documenter des composants, des bibliothèques ou des services à partir de leurs dossiers sources, consultez [Éléments du registre](/fr/docs/docs/registry-items).
