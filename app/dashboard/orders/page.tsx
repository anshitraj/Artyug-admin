"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

const STATUS_COLORS: Record<string, string> = {
  completed: "badge-success", pending: "badge-warning", failed: "badge-danger", cancelled: "badge-danger"
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from("orders")
        .select("id,artwork_id,artwork_title,buyer_id,buyer_name,seller_name,amount,status,payment_method,purchase_mode,created_at")
        .order("created_at", { ascending: false });
      setOrders(data || []);
      setLoading(false);
    }
    load();
  }, []);

  const filtered = orders.filter(o => {
    const matchSearch =
      (o.buyer_name || "").toLowerCase().includes(search.toLowerCase()) ||
      (o.artwork_title || "").toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || o.status === filter;
    return matchSearch && matchFilter;
  });

  const total = filtered.reduce((s, o) => s + (o.amount || 0), 0);

  return (
    <div style={{ padding: "32px 36px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800 }}>Orders 🛒</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 14, marginTop: 4 }}>
            {filtered.length} orders · Total: ₹{total.toLocaleString()}
          </p>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <select className="input" value={filter} onChange={e => setFilter(e.target.value)} style={{ width: 140 }}>
            {["all","completed","pending","failed","cancelled"].map(s => <option key={s} value={s}>{s[0].toUpperCase()+s.slice(1)}</option>)}
          </select>
          <div className="search-box" style={{ width: 240 }}>
            <span className="search-icon">🔍</span>
            <input className="input" placeholder="Search orders..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr><th>Artwork</th><th>Buyer</th><th>Seller</th><th>Amount</th><th>Method</th><th>Mode</th><th>Status</th><th>Date</th></tr>
          </thead>
          <tbody>
            {loading ? Array(6).fill(0).map((_, i) => (
              <tr key={i}><td colSpan={8}><div className="skeleton" style={{ height: 20, borderRadius: 4 }} /></td></tr>
            )) : filtered.map(o => (
              <tr key={o.id}>
                <td style={{ maxWidth: 200 }}>
                  <div style={{ fontWeight: 600, fontSize: 14, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {o.artwork_title || "Unknown"}
                  </div>
                  <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{o.id.slice(0, 8)}…</div>
                </td>
                <td style={{ fontSize: 14 }}>{o.buyer_name || "—"}</td>
                <td style={{ fontSize: 14, color: "var(--text-secondary)" }}>{o.seller_name || "—"}</td>
                <td style={{ fontWeight: 700, color: "var(--accent-light)" }}>
                  {o.amount ? `₹${o.amount.toLocaleString()}` : "—"}
                </td>
                <td><span className="badge badge-info">{o.payment_method || "—"}</span></td>
                <td><span className={`badge ${o.purchase_mode === "demo" ? "badge-warning" : "badge-purple"}`}>{o.purchase_mode || "live"}</span></td>
                <td><span className={`badge ${STATUS_COLORS[o.status] || "badge-info"}`}>{o.status}</span></td>
                <td style={{ fontSize: 12, color: "var(--text-muted)" }}>
                  {o.created_at ? new Date(o.created_at).toLocaleDateString() : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
