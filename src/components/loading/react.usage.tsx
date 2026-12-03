import { Loading } from "@krak-stack/registry/loading/react";

export const PendingPage = () => <Loading variant="centered" />;

export const RefreshingRecords = () => (
  <Loading className="justify-start" label="Refreshing records…" />
);
