import { describe, expect, it } from "@effect/vitest";
import { createRequire } from "node:module";
import { NotificationMenu } from "@krak-stack/notifications/client";
import { NotificationMenu as RegistryNotificationMenu } from "@krak-stack/registry/notification-menu/react";
import { NotificationContacts } from "@krak-stack/notifications/admin/contacts/react";
import { NotificationCampaigns } from "@krak-stack/notifications/admin/campaigns/react";
import { NotificationOperations } from "@krak-stack/notifications/admin/operations/react";
import { NotificationDeliveries } from "@krak-stack/notifications/admin/deliveries/react";
import { NotificationPresentationProvider } from "@krak-stack/notifications/admin/presentation/react";
import {
  makeNotificationContactAtoms,
  makeSendContactAtoms,
  makeNotificationCampaignAtoms,
  makeSendCampaignAtoms,
  makeNotificationOperationsAtoms,
  makeSendOperationsAtoms,
} from "@krak-stack/notifications/admin/atoms";

describe("notification admin package exports", () => {
  it("loads every published React entry point", () => {
    for (const component of [
      NotificationContacts,
      NotificationCampaigns,
      NotificationOperations,
      NotificationDeliveries,
      NotificationPresentationProvider,
    ]) {
      expect(typeof component).toBe("function");
    }
  });

  it("uses the registry's React inbox component without copying it", () => {
    expect(NotificationMenu).toBe(RegistryNotificationMenu);
  });

  it("keeps existing Effect Atom factory names as aliases", () => {
    expect(makeNotificationContactAtoms).toBe(makeSendContactAtoms);
    expect(makeNotificationCampaignAtoms).toBe(makeSendCampaignAtoms);
    expect(makeNotificationOperationsAtoms).toBe(makeSendOperationsAtoms);
  });

  it("does not expose administration screens through registry", () => {
    const require = createRequire(import.meta.url);
    for (const screen of ["contacts", "campaigns", "operations"]) {
      expect(() =>
        require.resolve(`@krak-stack/registry/notifications/${screen}`),
      ).toThrowError(
        new RegExp(
          `@krak-stack/registry/notifications/${screen}|subpath '\\./notifications/${screen}'`,
        ),
      );
    }
  });
});
