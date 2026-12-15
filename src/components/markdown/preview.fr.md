# Exemples Markdown

## Texte et liens

Écrivez du **texte en gras**, de _l’italique_, du ~~texte barré~~ ou du `code en ligne`. Échappez la ponctuation pour afficher des \*astérisques\*.

Consultez le [guide du service Docs](/fr/docs/docs "Service Docs") ou utilisez un lien automatique : <https://krakstack.net>.

Deux lignes dans le fichier source
peuvent former un seul paragraphe.

> Une citation peut contenir du **texte mis en forme**, un lien ou plusieurs paragraphes.
>
> Voici le deuxième paragraphe de la même citation.

---

## Niveaux de titres

### Niveau trois

#### Niveau quatre

##### Niveau cinq

###### Niveau six

## Listes et tâches

- Un élément de liste à puces
  - Un élément imbriqué
- Un autre élément de liste à puces

3. Une liste numérotée peut commencer à trois.
4. L’élément suivant continue la numérotation.

- [x] Écrire l’exemple
- [ ] Essayer l’autre onglet

## Images et tableaux

![Logo KrakStack](/favicon.ico "KrakStack")

| Élément      | Plateforme | Exemples |
| :----------- | :--------: | -------: |
| Bloc de code |   React    |        2 |
| Onglets      |    HTML    |        3 |

## Blocs de code

```ts
const features = ["titres", "tableaux", "onglets"];
console.log(features.join(", "));
```

```text
src/
└── components/
    └── markdown/
```

## Onglets et dépendances

Les onglets ci-dessous sont une extension Markdown. Chaque panneau contient du Markdown standard, dont une commande à copier et une liste de dépendances.

````tabs
- label: Paquet
  markdown: |
    Installez le paquet :

    ```sh
    bun add @krak-stack/registry
    ```

    **Dépendances**

    - `effect`
    - `parse5` pour le moteur de rendu HTML
- label: Code source
  markdown: |
    Installez les fichiers sources :

    ```sh
    bunx shadcn@latest add @krak-stack/markdown-html
    ```

    **Dépendances**

    - `effect`
    - `parse5` pour le moteur de rendu HTML
````

## HTML brut

Le HTML brut est affiché comme du texte, sans être exécuté : <span>balisage littéral</span>.
