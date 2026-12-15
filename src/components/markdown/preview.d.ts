declare module "*.md?compiled-markdown" {
  const preview: Pick<
    import("./schema").MarkdownContentProps,
    "html" | "codeBlocks"
  >;
  export default preview;
}
