# Markdown

Exécutez `compileMarkdown` depuis `@/components/markdown/server` côté serveur ou à l’étape de compilation. Le compilateur échappe le HTML brut, restreint les URL des liens et des images, et extrait les blocs de code. Transmettez `codeBlocks` avec `document` pour Effect UI HTML, ou avec `html` pour React. Les deux moteurs de rendu utilisent `CodeBlock` pour la coloration syntaxique.

L’installation du code source fournit le compilateur et le moteur de rendu choisi. Importez le composant depuis `@/components/markdown/react` ou `@/components/markdown/html`. Les points d’entrée npm contiennent les moteurs de rendu, pas le compilateur.

## Onglets

Utilisez un conteneur `Tabs` d’Effect Markdown au premier niveau, avec un bloc `Tab` par panneau. Indiquez le `label` de chaque onglet sur la ligne d’ouverture, puis écrivez du Markdown standard. La clôture externe comporte quatre deux-points, et celle de chaque panneau en comporte trois. Dans une citation, une liste ou un autre groupe d’onglets, le contenu des panneaux s’affiche sans onglets.

~~~~text
::::Tabs
:::Tab{label="Paquet"}
```sh
bun add @krak-stack/registry
```
:::

:::Tab{label="Code source"}
```sh
bunx shadcn@latest add @krak-stack/markdown-react
```
:::
::::
~~~~

::::Tabs
:::Tab{label="Paquet"}
```sh
bun add @krak-stack/registry
```
:::

:::Tab{label="Code source"}
```sh
bunx shadcn@latest add @krak-stack/markdown-react
```
:::
::::
