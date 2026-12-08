import { customFetch } from "@/api-client/custom-fetch";

export interface SeasonSettings {
  christmasMode: boolean;
}

export async function fetchSeasonSettings(): Promise<SeasonSettings> {
  return customFetch<SeasonSettings>("/api/settings/season", {
    method: "GET",
  });
}

export async function updateSeasonSettings(
  christmasMode: boolean
): Promise<SeasonSettings> {
  return customFetch<SeasonSettings>("/api/settings/season", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ christmasMode }),
  });
}
