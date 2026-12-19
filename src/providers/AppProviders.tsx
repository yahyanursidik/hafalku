import { Refine } from "@refinedev/core";
import type { ReactNode } from "react";
import { BrowserRouter } from "react-router";

type AppProvidersProps = {
  children: ReactNode;
};

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <BrowserRouter>
      <Refine options={{ disableTelemetry: true, syncWithLocation: false, warnWhenUnsavedChanges: false }}>
        {children}
      </Refine>
    </BrowserRouter>
  );
}
