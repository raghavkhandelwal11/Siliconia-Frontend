import { api, unwrap } from "@/lib/api/client";

/** Saves everything stored about the account as a JSON file (T8.6). */
export async function downloadMyData(): Promise<void> {
  const data = unwrap(await api.GET("/me/export"));
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `siliconics-my-data-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
