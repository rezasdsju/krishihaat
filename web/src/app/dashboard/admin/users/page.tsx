"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BadgeCheck, RotateCcw, ShieldOff, Users } from "lucide-react";
import AuthToast, {
  type AuthToastState,
  type AuthToastTone,
} from "@/components/auth/AuthToast";
import { ApiError, apiFetch } from "@/lib/api";
import { ApiAuthError, fetchApiToken } from "@/lib/api-auth";

interface AdminUser {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: "user" | "operator" | "admin";
  district?: string;
  farmName?: string;
  isVerified?: boolean;
  createdAt?: string;
}

const ROLE_FILTERS = [
  { value: "", label: "All Roles" },
  { value: "user", label: "Buyers" },
  { value: "operator", label: "Operators" },
  { value: "admin", label: "Admins" },
] as const;

function formatDate(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [roleFilter, setRoleFilter] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [toast, setToast] = useState<AuthToastState | null>(null);
  const toastId = useRef(1);

  const showToast = useCallback(
    (tone: AuthToastTone, title: string, description?: string) => {
      setToast({ id: toastId.current++, tone, title, description });
    },
    [],
  );

  const dismissToast = useCallback((id: number) => {
    setToast((current) => (current?.id === id ? null : current));
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadUsers = async () => {
      try {
        const token = await fetchApiToken();
        const query = roleFilter ? `?role=${encodeURIComponent(roleFilter)}` : "";
        const response = await apiFetch<{
          success: boolean;
          data: AdminUser[];
        }>(`/api/admin/users${query}`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (cancelled) return;
        setUsers(response.data ?? []);
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof ApiAuthError || err instanceof ApiError
            ? err.message
            : "Could not load users.",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadUsers();
    return () => {
      cancelled = true;
    };
  }, [roleFilter, reloadKey]);

  const handleToggleVerify = async (user: AdminUser) => {
    if (user.role !== "operator") return;
    const nextVerified = !user.isVerified;
    setBusyId(user._id);

    try {
      const token = await fetchApiToken();
      const response = await apiFetch<{
        success: boolean;
        data: Pick<AdminUser, "_id" | "isVerified">;
      }>(`/api/admin/users/${user._id}/verify`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ isVerified: nextVerified }),
      });

      setUsers((prev) =>
        prev.map((item) =>
          item._id === user._id
            ? { ...item, isVerified: response.data.isVerified }
            : item,
        ),
      );
      showToast(
        "success",
        nextVerified ? "Operator verified" : "Operator unverified",
        `${user.name} (${user.farmName || user.email})`,
      );
    } catch (err) {
      showToast(
        "error",
        "Verification update failed",
        err instanceof ApiAuthError || err instanceof ApiError
          ? err.message
          : "Could not update operator verification.",
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <AuthToast toast={toast} onDismiss={dismissToast} />

      <div>
        <h1 className="kh-display text-2xl font-bold text-[#12362b] dark:text-stone-50 sm:text-3xl">
          Users & Operator Verification
        </h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Review registered accounts, filter by role, and verify farmer group operators.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {ROLE_FILTERS.map((filter) => {
          const active = roleFilter === filter.value;
          return (
            <button
              key={filter.label}
              type="button"
              onClick={() => {
                setLoading(true);
                setRoleFilter(filter.value);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                active
                  ? "bg-[#103c2c] text-white dark:bg-lime-300 dark:text-[#0c2b20]"
                  : "border border-[color:var(--kh-line)] bg-[color:var(--kh-card)] text-stone-600 hover:border-emerald-700/30 dark:text-stone-300"
              }`}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="kh-card h-18 animate-pulse rounded-2xl bg-stone-200/60 dark:bg-white/[0.04]"
            />
          ))}
        </div>
      ) : error ? (
        <div className="kh-card rounded-2xl p-6 text-center">
          <p className="text-sm font-semibold text-rose-700 dark:text-rose-300">
            {error}
          </p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError(null);
              setReloadKey((k) => k + 1);
            }}
            className="kh-btn-secondary mt-4 text-xs"
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            Try again
          </button>
        </div>
      ) : users.length === 0 ? (
        <div className="kh-card rounded-2xl p-8 text-center">
          <Users aria-hidden="true" className="mx-auto size-10 text-stone-400" />
          <h2 className="mt-3 text-base font-black text-[#12362b] dark:text-stone-100">
            No users match this role
          </h2>
        </div>
      ) : (
        <div className="kh-card overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[color:var(--kh-line)] bg-stone-50/80 text-[11px] font-black uppercase tracking-[0.08em] text-stone-500 dark:bg-white/[0.03] dark:text-stone-400">
                <tr>
                  <th className="px-4 py-3.5">User</th>
                  <th className="px-4 py-3.5">Email</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="px-4 py-3.5">District</th>
                  <th className="px-4 py-3.5">Joined</th>
                  <th className="px-4 py-3.5">Verification</th>
                  <th className="px-4 py-3.5">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[color:var(--kh-line)]">
                {users.map((user) => {
                  const initial = (user.name || user.email).charAt(0).toUpperCase();
                  const busy = busyId === user._id;

                  return (
                    <tr
                      key={user._id}
                      className="hover:bg-stone-50/50 dark:hover:bg-white/[0.02]"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {user.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={user.image}
                              alt={user.name}
                              referrerPolicy="no-referrer"
                              className="size-9 shrink-0 rounded-full object-cover"
                            />
                          ) : (
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#103c2c] text-xs font-black text-lime-200 dark:bg-lime-300 dark:text-[#0c2b20]">
                              {initial}
                            </span>
                          )}
                          <div>
                            <p className="font-bold text-[#12362b] dark:text-stone-100">
                              {user.name}
                            </p>
                            {user.farmName && (
                              <p className="text-[11px] text-stone-500 dark:text-stone-400">
                                {user.farmName}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-stone-600 dark:text-stone-300">
                        {user.email}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-bold uppercase dark:bg-white/10">
                          {user.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-stone-500 dark:text-stone-400">
                        {user.district || "—"}
                      </td>
                      <td className="px-4 py-3 text-stone-500 dark:text-stone-400">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        {user.role === "operator" ? (
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${
                              user.isVerified
                                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-200"
                                : "bg-amber-100 text-amber-800 dark:bg-amber-300/15 dark:text-amber-200"
                            }`}
                          >
                            {user.isVerified ? "Verified" : "Pending"}
                          </span>
                        ) : (
                          <span className="text-stone-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {user.role === "operator" ? (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleToggleVerify(user)}
                            className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-bold text-white transition disabled:opacity-50 ${
                              user.isVerified
                                ? "bg-amber-600 hover:bg-amber-700"
                                : "bg-emerald-700 hover:bg-emerald-800"
                            }`}
                          >
                            {user.isVerified ? (
                              <>
                                <ShieldOff aria-hidden="true" className="size-3.5" />
                                Unverify
                              </>
                            ) : (
                              <>
                                <BadgeCheck aria-hidden="true" className="size-3.5" />
                                Verify
                              </>
                            )}
                          </button>
                        ) : (
                          <span className="text-stone-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
