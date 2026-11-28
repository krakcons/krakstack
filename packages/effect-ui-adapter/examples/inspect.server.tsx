import { renderToStaticMarkup } from "react-dom/server";

export const inspectReactRequested = (request: Request) =>
  new URL(request.url).searchParams.get("inspect") === "react";

export const inspectorToggle = (
  path: string,
  inspectReact: boolean,
  copy: {
    readonly label: string;
    readonly native: string;
    readonly react: string;
  },
) =>
  renderToStaticMarkup(
    <nav aria-label={copy.label} className="button-group">
      <a
        className="btn"
        href={`${path}?inspect=native`}
        aria-current={!inspectReact ? "page" : undefined}
        data-variant={inspectReact ? "outline" : undefined}
      >
        {copy.native}
      </a>
      <a
        className="btn"
        href={`${path}?inspect=react`}
        aria-current={inspectReact ? "page" : undefined}
        data-variant={!inspectReact ? "outline" : undefined}
      >
        {copy.react}
      </a>
    </nav>,
  );
