"use client";
import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { adminDelete, adminUpdate } from "@/lib/admin-api";

export default function ArtworksPage() {
  const [artworks, setArtworks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState<{msg: string; type: "success"|"danger"} | null>(null);
  const [editArt, setEditArt] = useState<any>(null);
  const [editForm, setEditForm] = useState({ title: "", description: "", price: "", status: "", is_for_sale: false, is_boosted: false });

  const showToast = (msg: string, type: "success"|"danger" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("paintings")
      .select("id,title,description,price,image_url,is_for_sale,is_sold,status,category,medium,views_count,is_boosted,created_at,artist_id")
      .order("created_at", { ascending: false });
    setArtworks(data || []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = artworks.filter(a =>
    (a.title || "").toLowerCase().includes(search.toLowerCase()) ||
    (a.category || "").toLowerCase().includes(search.toLowerCase())
  );

  const deleteArtwork = async (id: string, title: string) => {
    if (!confirm(`Delete artwork "${title}"? This cannot be undone.`)) return;
    try {
      await adminDelete("paintings", id);
      showToast(`"${title}" deleted.`, "danger");
      setArtworks(prev => prev.filter(a => a.id !== id));
    } catch (e: any) {
      showToast(`Error: ${e.message}`, "danger");
    }
  };

  const openEdit = (a: any) => {
    setEditArt(a);
    setEditForm({ title: a.title || "", description: a.description || "", price: String(a.price || ""), status: a.status || "active", is_for_sale: a.is_for_sale || false, is_boosted: a.is_boosted || false });
  };

  const saveEdit = async () => {
    if (!editArt) return;
    try {
      await adminUpdate("paintings", editArt.id, {
        ...editForm,
        price: editForm.price ? parseFloat(editForm.price) : null,
      });
      showToast("Artwork updated!", "success");
      setEditArt(null);
      load();
    } catch (e: any) {
      showToast(`Error: ${e.message}`, "danger");
    }
  };

  const toggleBoost = async (a: any) => {
    const val = !a.is_boosted;
    try {
      await adminUpdate("paintings", a.id, { is_boosted: val });
      showToast(`"${a.title}" ${val ? "boosted 🚀" : "unboosted"}`);
      setArtworks(prev => prev.map(x => x.id === a.id ? { ...x, is_boosted: val } : x));
    } catch (e: any) {
      showToast(`Error: ${e.message}`, "danger");
    }
  };

  return (
    <div style={{ padding: "32px 36px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800 }}>Artworks 🖼️</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 14, marginTop: 4 }}>{artworks.length} total listings</p>
        </div>
        <div className="search-box" style={{ width: 280 }}>
          <span className="search-icon">🔍</span>
          <input className="input" placeholder="Search artworks..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr><th>Artwork</th><th>Price</th><th>Status</th><th>Category</th><th>Views</th><th>For Sale</th><th>Boosted</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {loading ? (
              Array(8).fill(0).map((_, i) => (
                <tr key={i}><td colSpan={8}><div className="skeleton" style={{ height: 20, borderRadius: 4 }} /></td></tr>
              ))
            ) : filtered.map(a => (
              <tr key={a.id}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 44, height: 44, borderRadius: 8, overflow: "hidden", flexShrink: 0, background: "var(--bg-secondary)" }}>
                      {a.image_url
                        ? <img src={a.image_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={e => { (e.target as any).style.display = "none"; }} />
                        : <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>🖼️</div>}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 14, maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.title}</div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{a.medium || "—"}</div>
                    </div>
                  </div>
                </td>
                <td style={{ fontWeight: 600 }}>{a.price ? `₹${a.price.toLocaleString()}` : <span style={{ color: "var(--text-muted)" }}>—</span>}</td>
                <td>
                  <span className={`badge ${a.status === "active" ? "badge-success" : a.status === "sold" ? "badge-danger" : "badge-warning"}`}>
                    {a.status || "draft"}
                  </span>
                </td>
                <td style={{ color: "var(--text-secondary)", fontSize: 13 }}>{a.category || "—"}</td>
                <td style={{ color: "var(--text-secondary)" }}>{a.views_count || 0}</td>
                <td>
                  {a.is_for_sale
                    ? <span className="badge badge-success">✓ For Sale</span>
                    : <span className="badge badge-info">Not Listed</span>}
                </td>
                <td>
                  {a.is_boosted
                    ? <span className="badge badge-warning">🚀 Boosted</span>
                    : <span style={{ color: "var(--text-muted)", fontSize: 13 }}>—</span>}
                </td>
                <td>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button className="btn-ghost" onClick={() => openEdit(a)} style={{ padding: "5px 10px", fontSize: 12 }}>✏️</button>
                    <button className="btn-ghost" onClick={() => toggleBoost(a)} style={{ padding: "5px 10px", fontSize: 12 }}>
                      {a.is_boosted ? "⬇️" : "🚀"}
                    </button>
                    <button className="btn-danger" onClick={() => deleteArtwork(a.id, a.title)}>🗑️</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      {editArt && (
        <div className="modal-overlay" onClick={() => setEditArt(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 style={{ fontWeight: 800, fontSize: 20, marginBottom: 24 }}>Edit Artwork ✏️</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", display: "block", marginBottom: 6 }}>Title</label>
                <input className="input" value={editForm.title} onChange={e => setEditForm(p => ({ ...p, title: e.target.value }))} />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", display: "block", marginBottom: 6 }}>Description</label>
                <textarea className="input" rows={3} value={editForm.description} onChange={e => setEditForm(p => ({ ...p, description: e.target.value }))} style={{ resize: "vertical" }} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", display: "block", marginBottom: 6 }}>Price (₹)</label>
                  <input className="input" type="number" value={editForm.price} onChange={e => setEditForm(p => ({ ...p, price: e.target.value }))} />
                </div>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", display: "block", marginBottom: 6 }}>Status</label>
                  <select className="input" value={editForm.status} onChange={e => setEditForm(p => ({ ...p, status: e.target.value }))}>
                    {["active","draft","sold","removed"].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ display: "flex", gap: 20 }}>
                {[["is_for_sale", "🏷️ For Sale"], ["is_boosted", "🚀 Boosted"]].map(([key, label]) => (
                  <label key={key} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 14 }}>
                    <input type="checkbox" checked={(editForm as any)[key]} onChange={e => setEditForm(p => ({ ...p, [key]: e.target.checked }))} />
                    {label}
                  </label>
                ))}
              </div>
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 28, justifyContent: "flex-end" }}>
              <button className="btn-ghost" onClick={() => setEditArt(null)}>Cancel</button>
              <button className="btn-primary" onClick={saveEdit}>💾 Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast">
          <span>{toast.type === "success" ? "✅" : "🗑️"}</span>
          <span style={{ color: toast.type === "success" ? "var(--success)" : "var(--danger)" }}>{toast.msg}</span>
        </div>
      )}
    </div>
  );
}
