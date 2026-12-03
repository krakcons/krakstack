import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { NotificationMenu } from "./react";
import { notificationExamples } from "./index.preview";

export const Preview = () => {
  const [readIds, setReadIds] = useState<readonly string[]>([]);
  const [archivedIds, setArchivedIds] = useState<readonly string[]>(["export"]);
  const [resetKey, setResetKey] = useState(0);
  const notifications = notificationExamples(readIds, archivedIds);
  return (
    <Card className="bg-[var(--surface-strong)]">
      <CardHeader>
        <CardTitle>{m.notification_menu_preview_title()}</CardTitle>
        <CardDescription>
          {m.notification_menu_preview_description()}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex min-h-40 items-center justify-center gap-4">
        <NotificationMenu
          key={resetKey}
          locale={getLocale()}
          notifications={notifications}
          onMarkRead={(ids) =>
            setReadIds((previous) => [...new Set([...previous, ...ids])])
          }
          onArchive={(ids) =>
            setArchivedIds((previous) => [...new Set([...previous, ...ids])])
          }
        />
        <Button
          onClick={() => {
            setReadIds([]);
            setArchivedIds(["export"]);
            setResetKey((previous) => previous + 1);
          }}
          type="button"
          variant="outline"
        >
          {m.notification_menu_preview_reset()}
        </Button>
      </CardContent>
    </Card>
  );
};
