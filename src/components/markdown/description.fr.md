# Markdown

Exécutez `compileMarkdown` depuis `@/components/markdown/server` côté serveur ou à l’étape de compilation. Le compilateur échappe le HTML brut, restreint les URL des liens et des images, et extrait les blocs de code. Transmettez les résultats `html` et `codeBlocks` ensemble à `MarkdownContent`, qui utilise `CodeBlock` pour la coloration syntaxique. Ne transmettez pas de HTML non fiable directement au composant.

L’installation du code source fournit le compilateur et le moteur de rendu choisi. Importez le composant depuis `@/components/markdown/react` ou `@/components/markdown/html`. Les points d’entrée npm contiennent les moteurs de rendu, pas le compilateur.

## Onglets

Un bloc `tabs` contient une liste YAML. Chaque champ `label` nomme un onglet et chaque champ `markdown` contient du Markdown standard. Utilisez une clôture externe plus longue si un onglet contient du code clôturé. Les groupes d’onglets imbriqués ne sont pas pris en charge.

~~~~text
````tabs
- label: Paquet
  markdown: |
    ```sh
    bun add @krak-stack/registry
    ```
- label: Code source
  markdown: |
    ```sh
    bunx shadcn@latest add @krak-stack/markdown
    ```
````
~~~~

````tabs
- label: Paquet
  markdown: |
    ```sh
    bun add @krak-stack/registry
    ```
- label: Code source
  markdown: |
    ```sh
    bunx shadcn@latest add @krak-stack/markdown
    ```
````
