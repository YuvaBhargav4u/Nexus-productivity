import { type ReactNode } from "react";

interface FeatureWrapperProps {
  enabled: boolean;
  children: ReactNode;
}

export function FeatureWrapper({ enabled, children }: FeatureWrapperProps) {
  if (!enabled) return null;
  return <>{children}</>;
}
