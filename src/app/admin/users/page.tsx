"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function AdminUsersPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    api.admin.users().then(setData).catch(() => {});
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ color: "var(--text-1)" }}>المستخدمون</h1>
      <div className="space-y-2">
        {(data?.users ?? []).map((u: any) => (
          <div key={u.id} className="card p-4 flex items-center gap-4 text-sm">
            <div className="flex-1">
              <p className="font-medium" style={{ color: "var(--text-1)" }}>{u.full_name ?? u.email}</p>
              <p className="text-xs" style={{ color: "var(--text-3)" }}>{u.email}</p>
            </div>
            <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "var(--surface-3)", color: "var(--text-2)" }}>{u.plan}</span>
            <span className="text-xs" style={{ color: "var(--text-3)" }}>{u.german_level}</span>
            <span className={`text-xs ${u.is_active ? "text-green-500" : "text-red-500"}`}>{u.is_active ? "نشط" : "معطل"}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
