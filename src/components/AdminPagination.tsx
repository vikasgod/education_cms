"use client";

import Link from "next/link";

type AdminPaginationProps = {
  page: number;
  pages: number;
  total: number;
  itemLabel: string;
  limit?: number;
  loading?: boolean;
} & (
  | { onChange: (page: number) => void; basePath?: never }
  | { basePath: string; onChange?: never }
);

export default function AdminPagination({ page, pages, total, itemLabel, limit = 10, loading = false, onChange, basePath }: AdminPaginationProps) {
  const firstItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const lastItem = Math.min(page * limit, total);
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginTop: 20 }}>
      <span style={{ color: "#667085", fontSize: 14 }}>Showing {firstItem} to {lastItem} of {total} {itemLabel}</span>
      <div style={{ display: "flex", gap: 8 }}>
        {[
          { label: "Previous", target: page - 1, disabled: loading || page <= 1 },
          { label: "Next", target: page + 1, disabled: loading || page >= pages },
        ].map(({ label, target, disabled }) => (
          basePath && !disabled ? (
            <Link key={label} className="btn secondary" href={`${basePath}?page=${target}`}>{label}</Link>
          ) : (
            <button key={label} type="button" className="btn secondary" onClick={() => onChange?.(target)} disabled={disabled}>
              {label}
            </button>
          )
        ))}
      </div>
    </div>
  );
}
