declare module "*.md?compiled-markdown" {
  const preview: Omit<
    ReturnType<typeof import("./server").compileMarkdown>,
    "source"
  >;
  export default preview;
}
