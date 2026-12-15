# Markdown showcase

## Text and links

Write **bold text**, _emphasis_, ~~strikethrough~~, or `inline code`. Escape punctuation to show literal \*asterisks\*.

Read the [Docs service guide](/en/docs/docs "Docs service"), or use an automatic link: <https://krakstack.net>.

Two lines in the source
can flow as one paragraph.

> A blockquote can contain **formatted text**, a link, or more than one paragraph.
>
> This is the second paragraph of the same quote.

---

## Heading levels

### Level three

#### Level four

##### Level five

###### Level six

## Lists and tasks

- An unordered item
  - A nested item
- Another unordered item

3. An ordered list can start at three.
4. The next item follows its numbering.

- [x] Write the example
- [ ] Try the other tab

## Images and tables

![KrakStack logo](/favicon.ico "KrakStack")

| Item       | Platform | Examples |
| :--------- | :------: | -------: |
| Code Block |  React   |        2 |
| Tabs       |   HTML   |        3 |

## Code blocks

```ts
const features = ["headings", "tables", "tabs"];
console.log(features.join(", "));
```

```text
src/
└── components/
    └── markdown/
```

## Tabs and dependencies

The tabs below are a Markdown extension. Each panel contains ordinary Markdown, including a copyable command and a dependency list.

````tabs
- label: Package
  markdown: |
    Install the package:

    ```sh
    bun add @krak-stack/registry
    ```

    **Dependencies**

    - `effect`
    - `parse5` for the HTML renderer
- label: Source
  markdown: |
    Install the source files:

    ```sh
    bunx shadcn@latest add @krak-stack/markdown-html
    ```

    **Dependencies**

    - `effect`
    - `parse5` for the HTML renderer
````

## Raw HTML

Raw HTML is displayed as text, not executed: <span>literal markup</span>.
