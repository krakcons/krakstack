import { AsyncResult } from "effect/reactivity";
import { Component } from "effect/ui";
import { useKrakstackLocale } from "@/components/krakstack-provider/react";
import { Identicon } from "@/components/identicon/react";
import { StatsCard, StatsCardGroup } from "@/components/stats-card/react";
import { React } from "@/lib/effect-ui-adapter/react";
import {
  CalendarDays,
  CircleCheck,
  Clock,
  Eye,
  Layers,
  MapPin,
  Monitor,
  Rows3,
} from "lucide-react";
import { eventsBrowserQueryLayer } from "../../../index";
import { EventsTableView } from "../../events-table/react";
import { sessionDetailsClasses as classes } from "../classes";
import {
  sessionDetails,
  sessionDetailsOptions,
  sessionDetailsBehaviours,
  sessionDetailsResult,
  sessionDetailsMessages,
} from "../index";
import type { SessionDetailsProps, SessionDetailsQueryProps } from "../schema";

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

export const SessionDetailsView = (props: SessionDetailsProps) => {
  const { text, metrics, table } = sessionDetails(
    props,
    useKrakstackLocale(props.locale),
  );
  return (
    <div className={classes.root}>
      <section aria-label={text.overview} className={classes.overview}>
        <div className={classes.identity}>
          <Identicon
            seed={props.session.id}
            variant="face"
            size={44}
            className={classes.identicon}
          />
          <div className="min-w-0">
            <h2 className={classes.title}>{text.overview}</h2>
            <p className={classes.id}>{props.session.id}</p>
          </div>
        </div>
        <StatsCardGroup attached>
          {metrics.map(({ key, label, value }) => {
            const Icon = metricIcons[key];
            return (
              <StatsCard
                key={key}
                size="sm"
                title={label}
                value={value}
                icon={<Icon aria-hidden />}
              />
            );
          })}
        </StatsCardGroup>
      </section>
      <div className={classes.activity}>
        <h2 className={classes.activityTitle}>{text.activity}</h2>
        <EventsTableView {...table} />
      </div>
    </div>
  );
};

const model = React.component(sessionDetailsOptions)
  .make(sessionDetailsBehaviours)
  .pipe(Component.provide(eventsBrowserQueryLayer("")));

export const SessionDetails = (props: SessionDetailsQueryProps) => {
  const h = React.useView(model, props);
  const result = sessionDetailsResult(
    sessionDetailsMessages(useKrakstackLocale(props.locale), props.messages),
    h.queries?.detail ?? AsyncResult.initial(),
  );
  return result.status === "success" ? (
    <SessionDetailsView {...props} {...result.detail} />
  ) : (
    <p role={result.status === "error" ? "alert" : "status"}>{result.text}</p>
  );
};
