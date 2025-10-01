"use client";

import React, { PropsWithChildren } from "react";
import { SessionProvider } from "next-auth/react";

export default function AppProviders({ children }: PropsWithChildren<{}>) {
  return <SessionProvider>{children}</SessionProvider>;
}
