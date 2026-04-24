import { api } from "@/lib/api";

export function useFeatureLog() {
  return (featureId: string) => {
    api.post("/feature-usage", {
      featureId,
      invokedAt: new Date(),
    }).catch(console.error); // Ignore errors in logging
  };
}
