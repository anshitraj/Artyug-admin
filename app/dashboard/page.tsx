"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Stats = {
  users: number; artworks: number; orders: number;
  communities: number; revenue: number; verified: number;
};

export default function DashboardOverview() {
  const [stats, setStats] = useState<Stats>({ users: 0, artworks: 0, orders: 0, communities: 0, revenue: 0, verified: 0 });
  const [recentUsers, setRecentUsers] = useState<any[]>([]);
  const [recentArtworks, setRecentArtworks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [u, p, o, c, rev, ver, ru, ra] = await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("paintings").select("id", { count: "exact", head: true }),
        supabase.from("orders").select("id", { count: "exact", head: true }),
        supabase.from("communities").select("id", { count: "exact", head: true }),
        supabase.from("orders").select("amount").eq("status", "completed"),
        supabase.from("profiles").select("id", { count: "exact", head: true }).eq("is_verified", true),
        supabase.from("profiles").select("id,username,display_name,created_at,artist_type").order("created_at", { ascending: false }).limit(5),
        supabase.from("paintings").select("id,title,image_url,price,created_at,status").order("created_at", { ascending: false }).limit(5),
      ]);
      const totalRevenue = (rev.data || []).reduce((s: number, r: any) => s + (r.amount || 0), 0);
      setStats({ users: u.count || 0, artworks: p.count || 0, orders: o.count || 0, communities: c.count || 0, revenue: totalRevenue, verified: ver.count || 0 });
      setRecentUsers(ru.data || []);
      setRecentArtworks(ra.data || []);
      setLoading(false);
    }
    load();
  }, []);

  const CARDS = [
    { label: "Total Users", value: stats.users, icon: "👥", color: "#8b5cf6", sub: `${stats.verified} verified` },
    { label: "Artworks Listed", value: stats.artworks, icon: "🖼️", color: "#ec4899", sub: "All listings" },
    { label: "Total Orders", value: stats.orders, icon: "🛒", color: "#3b82f6", sub: "All time" },
    { label: "Communities", value: stats.communities, icon: "🏛️", color: "#10b981", sub: "Active groups" },
    { label: "Revenue (INR)", value: `₹${stats.revenue.toLocaleString()}`, icon: "💰", color: "#f59e0b", sub: "Completed orders" },
    { label: "Verified Artists", value: stats.verified, icon: "✅", color: "#06b6d4", sub: "Verified accounts" },
  ];

  return (
    <div style={{ padding: "32px 36px" }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: "var(--text-primary)" }}>
          Dashboard Overview 📊
        </h1>
        <p style={{ color: "var(--text-secondary)", marginTop: 6, fontSize: 14 }}>
          Welcome back, Admin. Here's what's happening on Artyug today.
        </p>
      </div>

      {/* Stats grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16, marginBottom: 32 }}>
        {CARDS.map((card, i) => (
          <div key={i} className="stat-card" style={{ animationDelay: `${i * 0.05}s` }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <div style={{ fontSize: 28 }}>{card.icon}</div>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: card.color, boxShadow: `0 0 10px ${card.color}` }}></div>
            </div>
            {loading ? (
              <div className="skeleton" style={{ height: 32, borderRadius: 8, marginBottom: 8 }} />
            ) : (
              <div style={{ fontSize: 28, fontWeight: 800, color: "var(--text-primary)", marginBottom: 4 }}>
                {card.value}
              </div>
            )}
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)" }}>{card.label}</div>
            <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Recent rows */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {/* Recent users */}
        <div className="card" style={{ overflow: "hidden" }}>
          <div style={{ padding: "20px 20px 12px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ fontWeight: 700, fontSize: 16 }}>Recent Users</h2>
            <a href="/dashboard/users" style={{ color: "var(--accent)", fontSize: 13 }}>View all →</a>
          </div>
          <div style={{ padding: "8px 0" }}>
            {recentUsers.map((u, i) => (
              <div key={i} style={{ padding: "12px 20px", display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                <div className="avatar" style={{ fontSize: 14 }}>
                  {(u.display_name || u.username || "?")[0].toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 14, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {u.display_name || u.username || "Unnamed"}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>@{u.username || "—"}</div>
                </div>
                {u.artist_type && <span className="badge badge-purple" style={{ fontSize: 11 }}>{u.artist_type}</span>}
              </div>
            ))}
          </div>
        </div>

        {/* Recent artworks */}
        <div className="card" style={{ overflow: "hidden" }}>
          <div style={{ padding: "20px 20px 12px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ fontWeight: 700, fontSize: 16 }}>Recent Artworks</h2>
            <a href="/dashboard/artworks" style={{ color: "var(--accent)", fontSize: 13 }}>View all →</a>
          </div>
          <div style={{ padding: "8px 0" }}>
            {recentArtworks.map((a, i) => (
              <div key={i} style={{ padding: "12px 20px", display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                <div style={{ width: 40, height: 40, borderRadius: 8, overflow: "hidden", flexShrink: 0, background: "var(--bg-secondary)" }}>
                  {a.image_url ? (
                    <img src={a.image_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
                  ) : <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🖼️</div>}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 14, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.title}</div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{a.price ? `₹${a.price}` : "No price"}</div>
                </div>
                <span className={`badge ${a.status === "active" ? "badge-success" : "badge-warning"}`} style={{ fontSize: 11 }}>
                  {a.status || "draft"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
