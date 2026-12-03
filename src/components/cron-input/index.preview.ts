import { m } from "@/paraglide/messages";

export const initialCron = "0 9 * * 1-5";
export const previewSchedule = {
  timeZone: "America/Toronto",
  referenceTime: new Date("2026-11-10T12:00:00Z"),
};
export const cronExamples = () => [
  { value: "0 * * * *", label: m.cron_example_hourly() },
  { value: "0 9 * * *", label: m.cron_example_daily() },
  { value: initialCron, label: m.cron_example_weekdays() },
];
