import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { Identicon } from "@/components/identicon/html";
import { StatsCard, StatsCardGroup } from "@/components/stats-card/html";
import {
  CalendarDays,
  CircleCheck,
  Clock,
  Eye,
  Layers,
  MapPin,
  Monitor,
  Rows3,
} from "@/lib/lucide-effect";
import { EventsTableView } from "../../events-table/html";
import { sessionDetailsClasses as classes } from "../classes";
import {
  sessionDetails,
  sessionDetailsOptions,
  sessionDetailsBehaviours,
  sessionDetailsResult,
  sessionDetailsMessages,
} from "../index";
import { SessionDetailsProps } from "../schema";

const metricIcons = {
  firstSeen: CalendarDays,
  lastSeen: CircleCheck,
  location: MapPin,
  environment: Monitor,
  visits: Layers,
  views: Eye,
  events: Rows3,
  duration: Clock,
} as const;

export const SessionDetailsView = Html.component({
  name: "SessionDetails",
  props: SessionDetailsProps,
  model: Schema.Null,
  message: Schema.Never,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  init: () => null,
  update: () => null,
  view: (h) => {
    const { text, metrics, table } = sessionDetails(
      h.props,
      h.props.locale ?? h.reads.localeConfig?.locale ?? "en",
    );
    return h.div.class(classes.root).children(
      h.section
        .attr("aria-label", text.overview)
        .class(classes.overview)
        .children(
          h.div.class(classes.identity).children(
            Identicon(h, {
              props: {
                seed: h.props.session.id,
                variant: "face",
                size: 44,
                className: classes.identicon,
              },
            }),
            h.div
              .class("min-w-0")
              .children(
                h.h2.class(classes.title).children(text.overview),
                h.p.class(classes.id).children(h.props.session.id),
              ),
          ),
          StatsCardGroup(h, {
            props: { attached: true },
            slots: {
              content: metrics.map(({ key, label, value }) =>
                StatsCard(h, {
                  key,
                  props: {
                    size: "sm",
                    title: label,
                    value,
                  },
                  slots: { icon: metricIcons[key](h, { size: 16 }) },
                }),
              ),
            },
          }),
        ),
      h.div
        .class(classes.activity)
        .children(
          h.h2.class(classes.activityTitle).children(text.activity),
          EventsTableView(h, { props: table }),
        ),
    );
  },
});

export const SessionDetails = Html.component({
  ...sessionDetailsOptions,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...sessionDetailsBehaviours,
  view: (h) => {
    const result = sessionDetailsResult(
      sessionDetailsMessages(
        h.props.locale ?? h.reads.localeConfig?.locale,
        h.props.messages,
      ),
      h.queries.detail,
    );
    if (result.status !== "success")
      return h.p
        .attr("role", result.status === "error" ? "alert" : "status")
        .children(result.text);
    return SessionDetailsView(h, { props: { ...h.props, ...result.detail } });
  },
});
