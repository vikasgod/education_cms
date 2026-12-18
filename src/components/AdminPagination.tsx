"use client";

type AdminPaginationProps = {
  page: number;
  pages: number;
  total: number;
  itemLabel: string;
  limit?: number;
  loading?: boolean;
  onChange: (page: number) => void;
};

export default function AdminPagination({ page, pages, total, itemLabel, limit = 10, loading = false, onChange }: AdminPaginationProps) {
  const firstItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const lastItem = Math.min(page * limit, total);
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginTop: 20 }}>
      <span style={{ color: "#667085", fontSize: 14 }}>Showing {firstItem} to {lastItem} of {total} {itemLabel}</span>
      <div style={{ display: "flex", gap: 8 }}>
        <button type="button" className="btn secondary" onClick={() => onChange(page - 1)} disabled={loading || page <= 1}>
          Previous
        </button>
        <button type="button" className="btn secondary" onClick={() => onChange(page + 1)} disabled={loading || page >= pages}>
          Next
        </button>
      </div>
    </div>
  );
}
