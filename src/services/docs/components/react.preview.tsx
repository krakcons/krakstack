import { DocsArticle, DocsLayout } from "./react";
import { docsPreview } from "./index.preview";

export const Preview = () => {
  const { layout, article, heading, description } = docsPreview();
  return (
    <div className="relative h-96 overflow-auto rounded-lg border [contain:paint] [&_main]:min-h-96">
      <DocsLayout {...layout}>
        <DocsArticle {...article}>
          <section className="space-y-2">
            <h2 id={heading.id} className="text-xl font-semibold">
              {heading.title}
            </h2>
            <p>{description}</p>
          </section>
        </DocsArticle>
      </DocsLayout>
    </div>
  );
};
