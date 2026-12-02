import { RegistryDocsLayout } from "@/components/registry-docs-layout";
import { AgentsPreview } from "@/components/registry-previews/agents-preview";
import { ButtonPreview } from "@/components/registry-previews/button-preview";
import { DialogPreview } from "@/components/registry-previews/dialog-preview";
import { FieldPreview } from "@/components/registry-previews/field-preview";
import { SupportDialogPreview } from "@/components/registry-previews/support-dialog-preview";
import { RegistryExample } from "@/components/registry-example";
import { RegistryInstallation } from "@/components/registry-installation";
import { RegistryTabPreferencesProvider } from "@/hooks/use-registry-tab-preference";
import { registryDocsSections } from "@/lib/registry-docs-sections";
import { hasInstallationTabs } from "@/lib/registry-installation";
import { getRegistryPreviewSource } from "@/lib/registry-preview";
import {
  defaultRegistryTabPreferences,
  getRegistryTabPreferences,
} from "@/lib/registry-tab-preferences";
import { m } from "@/paraglide/messages";
import { QueryStandard } from "@/lib/query";
import type { RegistryItem } from "@/lib/registry";
import { getRegistryItem } from "@/lib/registry";
import {
  DocsContent,
  DocsFooter,
  DocsHeader,
  DocsNotFound,
  DocsPage,
  type DocsHeading,
} from "@krak-stack/registry/docs";
import {
  getAgentsPreviewMarkdown,
  getRegistryDocsPage,
  getRegistryDocsPages,
  makeRegistryDocs,
  registryDocsShell,
} from "@/lib/registry-docs";
import { getLocale } from "@/paraglide/runtime";
import { TrackingNotice } from "@/services/events/client/tracking-notice";
import {
  Await,
  createFileRoute,
  notFound,
  redirect,
} from "@tanstack/react-router";
import {
  lazy,
  Suspense,
  type ComponentType,
  type LazyExoticComponent,
} from "react";

const mapMenuPreview = lazy(() =>
  import("@/components/registry-previews/map-menu-preview").then(
    ({ MapMenuPreview }) => ({
      default: MapMenuPreview,
    }),
  ),
);

const registryPreviews: Readonly<
  Record<string, LazyExoticComponent<ComponentType> | undefined>
> = Object.fromEntries([
  [
    "time-picker",
    lazy(() =>
      import("@/components/registry-previews/time-picker-preview").then(
        ({ TimePickerPreview }) => ({ default: TimePickerPreview }),
      ),
    ),
  ],
  [
    "date-picker",
    lazy(() =>
      import("@/components/registry-previews/date-picker-preview").then(
        ({ DatePickerPreview }) => ({ default: DatePickerPreview }),
      ),
    ),
  ],
  [
    "select-with-custom-input",
    lazy(() =>
      import("@/components/registry-previews/select-with-custom-input-preview").then(
        ({ SelectWithCustomInputPreview }) => ({
          default: SelectWithCustomInputPreview,
        }),
      ),
    ),
  ],
  [
    "toast",
    lazy(() =>
      import("@/components/registry-previews/toast-preview").then(
        ({ ToastPreview }) => ({ default: ToastPreview }),
      ),
    ),
  ],
  [
    "cron-expression-editor",
    lazy(() =>
      import("@/components/registry-previews/cron-expression-editor-preview").then(
        ({ CronExpressionEditorPreview }) => ({
          default: CronExpressionEditorPreview,
        }),
      ),
    ),
  ],
  [
    "phone-number-input",
    lazy(() =>
      import("@/components/registry-previews/phone-number-input-preview").then(
        ({ PhoneNumberInputPreview }) => ({ default: PhoneNumberInputPreview }),
      ),
    ),
  ],
  [
    "image-crop-editor",
    lazy(() =>
      import("@/components/registry-previews/image-crop-editor-preview").then(
        ({ ImageCropEditorPreview }) => ({ default: ImageCropEditorPreview }),
      ),
    ),
  ],
  [
    "timezone-select",
    lazy(() =>
      import("@/components/registry-previews/timezone-select-preview").then(
        ({ TimezoneSelectPreview }) => ({ default: TimezoneSelectPreview }),
      ),
    ),
  ],
  [
    "async-action-button",
    lazy(() =>
      import("@/components/registry-previews/async-action-button-preview").then(
        ({ AsyncActionButtonPreview }) => ({
          default: AsyncActionButtonPreview,
        }),
      ),
    ),
  ],
  [
    "unsaved-changes-guard",
    lazy(() =>
      import("@/components/registry-previews/unsaved-changes-guard-preview").then(
        ({ UnsavedChangesGuardPreview }) => ({
          default: UnsavedChangesGuardPreview,
        }),
      ),
    ),
  ],
  [
    "danger-confirmation",
    lazy(() =>
      import("@/components/registry-previews/danger-confirmation-preview").then(
        ({ DangerConfirmationPreview }) => ({
          default: DangerConfirmationPreview,
        }),
      ),
    ),
  ],
  [
    "editable-text",
    lazy(() =>
      import("@/components/registry-previews/editable-text-preview").then(
        ({ EditableTextPreview }) => ({ default: EditableTextPreview }),
      ),
    ),
  ],
  [
    "presence-transition",
    lazy(() =>
      import("@/components/registry-previews/presence-transition-preview").then(
        ({ PresenceTransitionPreview }) => ({
          default: PresenceTransitionPreview,
        }),
      ),
    ),
  ],
  [
    "auto-height",
    lazy(() =>
      import("@/components/registry-previews/auto-height-preview").then(
        ({ AutoHeightPreview }) => ({ default: AutoHeightPreview }),
      ),
    ),
  ],
  [
    "rich-text-editor",
    lazy(() =>
      import("@/components/registry-previews/rich-text-editor-preview").then(
        ({ RichTextEditorPreview }) => ({ default: RichTextEditorPreview }),
      ),
    ),
  ],
  [
    "email-editor",
    lazy(() =>
      import("@/components/registry-previews/email-editor-preview").then(
        ({ EmailEditorPreview }) => ({ default: EmailEditorPreview }),
      ),
    ),
  ],
  [
    "animated-list",
    lazy(() =>
      import("@/components/registry-previews/animated-list-preview").then(
        ({ AnimatedListPreview }) => ({ default: AnimatedListPreview }),
      ),
    ),
  ],
  [
    "animated-number",
    lazy(() =>
      import("@/components/registry-previews/animated-number-preview").then(
        ({ AnimatedNumberPreview }) => ({ default: AnimatedNumberPreview }),
      ),
    ),
  ],
  [
    "app-switcher",
    lazy(() =>
      import("@/components/registry-previews/app-switcher-preview").then(
        ({ AppSwitcherPreview }) => ({ default: AppSwitcherPreview }),
      ),
    ),
  ],
  [
    "copy-value",
    lazy(() =>
      import("@/components/registry-previews/copy-value-preview").then(
        ({ CopyValuePreview }) => ({ default: CopyValuePreview }),
      ),
    ),
  ],
  [
    "bulk-list-input",
    lazy(() =>
      import("@/components/registry-previews/bulk-list-input-preview").then(
        ({ BulkListInputPreview }) => ({ default: BulkListInputPreview }),
      ),
    ),
  ],
  [
    "choice-cards",
    lazy(() =>
      import("@/components/registry-previews/choice-cards-preview").then(
        ({ ChoiceCardsPreview }) => ({ default: ChoiceCardsPreview }),
      ),
    ),
  ],
  [
    "upload-attachment",
    lazy(() =>
      import("@/components/registry-previews/upload-attachment-preview").then(
        ({ UploadAttachmentPreview }) => ({ default: UploadAttachmentPreview }),
      ),
    ),
  ],
  ["map-menu", mapMenuPreview],
  [
    "stepper",
    lazy(() =>
      import("@/components/registry-previews/stepper-preview").then(
        ({ StepperPreview }) => ({
          default: StepperPreview,
        }),
      ),
    ),
  ],
  [
    "error-component",
    lazy(() =>
      import("@/components/registry-previews/error-component-preview").then(
        ({ ErrorComponentPreview }) => ({ default: ErrorComponentPreview }),
      ),
    ),
  ],
  [
    "data-table",
    lazy(() =>
      import("@/components/registry-previews/data-table-preview").then(
        ({ DataTablePreview }) => ({ default: DataTablePreview }),
      ),
    ),
  ],
  [
    "form",
    lazy(() =>
      import("@/components/registry-previews/form-preview").then(
        ({ FormPreview }) => ({
          default: FormPreview,
        }),
      ),
    ),
  ],
  [
    "effect-form",
    lazy(() =>
      import("@/components/registry-previews/effect-form-preview").then(
        ({ EffectFormPreview }) => ({ default: EffectFormPreview }),
      ),
    ),
  ],
  [
    "file-picker",
    lazy(() =>
      import("@/components/registry-previews/file-picker-preview").then(
        ({ FilePickerPreview }) => ({ default: FilePickerPreview }),
      ),
    ),
  ],
  [
    "lint-format",
    lazy(() =>
      import("@/components/registry-previews/lint-format-preview").then(
        ({ LintFormatPreview }) => ({ default: LintFormatPreview }),
      ),
    ),
  ],
  [
    "copy-button",
    lazy(() =>
      import("@/components/registry-previews/copy-button-preview").then(
        ({ CopyButtonPreview }) => ({ default: CopyButtonPreview }),
      ),
    ),
  ],
  [
    "agent",
    lazy(() =>
      import("@/components/registry-previews/agent-preview").then(
        ({ AgentPreview }) => ({
          default: AgentPreview,
        }),
      ),
    ),
  ],
  [
    "loading",
    lazy(() =>
      import("@/components/registry-previews/loading-preview").then(
        ({ LoadingPreview }) => ({
          default: LoadingPreview,
        }),
      ),
    ),
  ],
  [
    "pagination",
    lazy(() =>
      import("@/components/registry-previews/pagination-preview").then(
        ({ PaginationPreview }) => ({ default: PaginationPreview }),
      ),
    ),
  ],
  [
    "notification-menu",
    lazy(() =>
      import("@/components/registry-previews/notification-menu-preview").then(
        ({ NotificationMenuPreview }) => ({ default: NotificationMenuPreview }),
      ),
    ),
  ],
  [
    "icon-input",
    lazy(() =>
      import("@/components/registry-previews/icon-input-preview").then(
        ({ IconInputPreview }) => ({ default: IconInputPreview }),
      ),
    ),
  ],
  [
    "color-picker",
    lazy(() =>
      import("@/components/registry-previews/color-picker-preview").then(
        ({ ColorPickerPreview }) => ({ default: ColorPickerPreview }),
      ),
    ),
  ],
  [
    "virtualized-combobox",
    lazy(() =>
      import("@/components/registry-previews/virtualized-combobox-preview").then(
        ({ VirtualizedComboboxPreview }) => ({
          default: VirtualizedComboboxPreview,
        }),
      ),
    ),
  ],
]);

export const Route = createFileRoute("/docs/{-$slug}")({
  validateSearch: QueryStandard,
  loader: async ({ params }) => {
    const pages = await getRegistryDocsPages();
    const docs = makeRegistryDocs(pages);
    const locale = getLocale();
    const resolution = docs.resolve(params.slug, locale);
    if (!resolution) throw notFound();
    if (!resolution.canonical) {
      throw redirect({ to: resolution.page.path, statusCode: 301 });
    }
    const page = await getRegistryDocsPage({
      slug: resolution.page.slug,
      locale,
    });
    if (!page) throw notFound();
    const item = getRegistryItem(resolution.page.slug);
    const agentsPreviewMarkdown =
      item?.name === "agents" ? await getAgentsPreviewMarkdown() : undefined;
    const previewSource =
      item && registryPreviews[item.name]
        ? getRegistryPreviewSource({ data: item.name })
        : Promise.resolve(null);
    return {
      agentsPreviewMarkdown,
      item,
      pages,
      resolution: { ...resolution, page },
      previewSource,
      tabPreferences:
        item && hasInstallationTabs(item.name)
          ? getRegistryTabPreferences()
          : undefined,
    };
  },
  headers: ({ loaderData }) =>
    loaderData?.tabPreferences
      ? { "Cache-Control": "private, no-store" }
      : undefined,
  head: ({ loaderData }) => {
    const docs = makeRegistryDocs(loaderData?.pages ?? []);
    const options: Parameters<typeof docs.getHead>[0] = {
      locale: loaderData?.resolution.page.locale ?? getLocale(),
    };
    if (loaderData?.resolution.page) options.page = loaderData.resolution.page;
    return docs.getHead(options);
  },
  component: RegistryDocs,
  notFoundComponent: () => (
    <DocsNotFound docs={registryDocsShell} locale={getLocale()} />
  ),
});

const platformPreviews: Partial<Record<string, typeof ButtonPreview>> = {
  button: ButtonPreview,
  dialog: DialogPreview,
  field: FieldPreview,
  "support-dialog": SupportDialogPreview,
};

function RegistryDocs() {
  const {
    agentsPreviewMarkdown,
    item,
    pages,
    resolution,
    previewSource,
    tabPreferences,
  } = Route.useLoaderData();
  const docs = makeRegistryDocs(pages);
  const install = item && hasInstallationTabs(item.name);
  const dependencyGroups = item ? getDependencyGroups(item) : [];
  const PlatformPreview = item && platformPreviews[item.name];
  const hasPreview =
    item &&
    (registryPreviews[item.name] ||
      (item.name === "agents" && agentsPreviewMarkdown));
  const toHeading = ({
    id,
    title,
  }: (typeof registryDocsSections)[keyof typeof registryDocsSections]): DocsHeading => ({
    id,
    title: title(),
    depth: 2,
  });
  const sectionHeadings = [
    ...(PlatformPreview || hasPreview ? [registryDocsSections.preview] : []),
    ...(PlatformPreview ? [registryDocsSections.usage] : []),
    ...(install ? [registryDocsSections.installation] : []),
  ].map(toHeading);
  const pageResolution =
    sectionHeadings.length || dependencyGroups.length
      ? {
          ...resolution,
          page: {
            ...resolution.page,
            headings: [
              ...sectionHeadings,
              ...resolution.page.headings,
              ...(dependencyGroups.length
                ? [toHeading(registryDocsSections.dependencies)]
                : []),
            ],
          },
        }
      : resolution;

  return (
    <RegistryTabPreferencesProvider
      key={tabPreferences ? "preferences" : "default"}
      initial={tabPreferences ?? defaultRegistryTabPreferences}
    >
      <RegistryDocsLayout docs={docs}>
        <DocsPage docs={docs} resolution={pageResolution}>
          <DocsHeader docs={docs} resolution={resolution} />
          <DocsContent docs={docs} resolution={pageResolution}>
            {PlatformPreview ? (
              <PlatformPreview />
            ) : hasPreview ? (
              <Suspense
                fallback={
                  <RegistryPreview
                    agentsMarkdown={agentsPreviewMarkdown}
                    slug={item.name}
                  />
                }
              >
                <Await promise={previewSource} key={item.name}>
                  {(source) => (
                    <RegistryPreview
                      agentsMarkdown={agentsPreviewMarkdown}
                      slug={item.name}
                      source={source}
                    />
                  )}
                </Await>
              </Suspense>
            ) : null}
            {install && <RegistryInstallation item={item} />}
          </DocsContent>
          {dependencyGroups.length > 0 && (
            <Dependencies groups={dependencyGroups} />
          )}
          <DocsFooter docs={docs} resolution={resolution} />
          {item?.name === "service-events" ? (
            <TrackingNotice locale={getLocale()} />
          ) : null}
        </DocsPage>
      </RegistryDocsLayout>
    </RegistryTabPreferencesProvider>
  );
}

const getDependencyGroups = (item: RegistryItem) =>
  [
    {
      title: m.registry_docs_dependencies(),
      items: item.dependencies,
      getHref: getNpmHref,
    },
    {
      title: m.registry_docs_dev_dependencies(),
      items: item.devDependencies,
      getHref: getNpmHref,
    },
    {
      title: m.registry_docs_registry_dependencies(),
      items: item.registryDependencies,
      getHref: getRegistryDependencyHref,
    },
  ].filter((section) => section.items?.length);

function Dependencies({
  groups,
}: {
  groups: ReturnType<typeof getDependencyGroups>;
}) {
  const { id, title } = registryDocsSections.dependencies;
  const columnsClass =
    groups.length === 1
      ? "md:grid-cols-1"
      : groups.length === 2
        ? "md:grid-cols-2"
        : "md:grid-cols-3";

  return (
    <section className="mt-12 border-t pt-8" aria-labelledby={id}>
      <h2 id={id} className="text-xl font-semibold tracking-tight">
        {title()}
      </h2>
      <p className="text-muted-foreground mt-2 text-sm">
        {m.registry_docs_dependencies_description()}
      </p>
      <div className={`mt-5 grid gap-6 ${columnsClass}`}>
        {groups.map((section) => (
          <section className="grid content-start gap-2" key={section.title}>
            <h3 className="text-sm font-medium">{section.title}</h3>
            <ul className="flex flex-wrap gap-1.5">
              {section.items?.map((dependency) => {
                const href = section.getHref(dependency);
                const external = !href.startsWith("/");

                return (
                  <li key={dependency}>
                    <a
                      className="bg-background text-foreground hover:border-primary hover:text-primary inline-flex rounded-md border px-2 py-1 font-mono text-xs transition-colors"
                      href={href}
                      rel={external ? "noreferrer" : undefined}
                      target={external ? "_blank" : undefined}
                    >
                      {dependency}
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}

function getNpmHref(dependency: string) {
  return `https://www.npmjs.com/package/${encodeURIComponent(getPackageName(dependency))}`;
}

function getPackageName(dependency: string) {
  const versionSeparator = dependency.indexOf(
    "@",
    dependency.startsWith("@") ? 1 : 0,
  );
  return versionSeparator === -1
    ? dependency
    : dependency.slice(0, versionSeparator);
}

function getRegistryDependencyHref(dependency: string) {
  const registryPrefix = "@krak-stack/";
  if (dependency.startsWith(registryPrefix)) {
    return `/docs/${encodeURIComponent(dependency.slice(registryPrefix.length))}`;
  }

  return `https://ui.shadcn.com/docs/components/${dependency}`;
}

function RegistryPreview({
  agentsMarkdown,
  slug,
  source,
}: {
  agentsMarkdown?: Awaited<ReturnType<typeof getAgentsPreviewMarkdown>>;
  slug: string;
  source?: string | null;
}) {
  const Preview = registryPreviews[slug];
  if (!Preview && !(slug === "agents" && agentsMarkdown)) return null;

  return (
    <RegistryExample source={source}>
      <Suspense fallback={null}>
        {slug === "agents" && agentsMarkdown ? (
          <AgentsPreview markdown={agentsMarkdown} />
        ) : Preview ? (
          <Preview />
        ) : null}
      </Suspense>
    </RegistryExample>
  );
}
