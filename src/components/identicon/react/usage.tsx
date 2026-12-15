import { Identicon } from "@krak-stack/registry/identicon/react";

export const ProfileIdenticon = ({ userId }: { userId: string }) => (
  <Identicon seed={userId} variant="face" size={32} animated />
);
