import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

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

export type Grievance = components["schemas"]["Grievance"];

export const grievancesKey = ["grievances"] as const;

/** The signed-in person's grievances (T8.7). */
export function useMyGrievances() {
  return useQuery({ queryKey: grievancesKey, queryFn: async () => unwrap(await api.GET("/me/grievances")).items });
}

export function useRaiseGrievance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { subject: string; body: string }) => unwrap(await api.POST("/me/grievances", { body: v })),
    onSuccess: () => qc.invalidateQueries({ queryKey: grievancesKey }),
  });
}

/** Whether the account can be deleted now, and if not, why. */
export function useDeletionCheck() {
  return useQuery({ queryKey: ["deletion"], queryFn: async () => unwrap(await api.GET("/me/deletion")) });
}

export async function deleteAccount(): Promise<void> {
  const res = await api.POST("/me/delete", { body: { confirm: "DELETE" } });
  if (!res.response.ok) unwrap(res);
}

export const adminGrievancesKey = (all: boolean) => ["admin-grievances", all] as const;

export function useAdminGrievances(all: boolean) {
  return useQuery({
    queryKey: adminGrievancesKey(all),
    queryFn: async () => unwrap(await api.GET("/admin/grievances", { params: { query: { all } } })).items,
  });
}

export function useAnswerGrievance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { id: string; status: "IN_PROGRESS" | "RESOLVED"; resolution?: string }) =>
      unwrap(
        await api.POST("/admin/grievances/{id}", {
          params: { path: { id: v.id } },
          body: { status: v.status, resolution: v.resolution },
        }),
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-grievances"] }),
  });
}
