"use client";
import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { adminDelete, adminUpdate } from "@/lib/admin-api";

export default function CommunitiesPage() {
  const [communities, setCommunities] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"communities"|"posts">("communities");
  const [toast, setToast] = useState<{msg: string; type: "success"|"danger"} | null>(null);
  const [editItem, setEditItem] = useState<any>(null);
  const [editForm, setEditForm] = useState({ name: "", description: "" });
  const [search, setSearch] = useState("");

  const showToast = (msg: string, type: "success"|"danger" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const load = useCallback(async () => {
    setLoading(true);
    const [c, p] = await Promise.all([
      supabase.from("communities").select("id,name,description,created_by,member_count,created_at").order("created_at", { ascending: false }),
      supabase.from("community_posts").select("id,community_id,user_id,content,created_at").order("created_at", { ascending: false })
    ]);
    setCommunities(c.data || []);
    setPosts(p.data || []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const deleteCommunity = async (id: string, name: string) => {
    if (!confirm(`Delete community "${name}"?`)) return;
    try {
      await adminDelete("communities", id);
      showToast(`Community "${name}" deleted.`, "danger");
      setCommunities(prev => prev.filter(c => c.id !== id));
    } catch (e: any) {
      showToast(`Error: ${e.message}`, "danger");
    }
  };

  const deletePost = async (id: string) => {
    if (!confirm("Delete this post?")) return;
    try {
      await adminDelete("community_posts", id);
      showToast("Post deleted.", "danger");
      setPosts(prev => prev.filter(p => p.id !== id));
    } catch (e: any) {
      showToast(`Error: ${e.message}`, "danger");
    }
  };

  const openEdit = (item: any) => {
    setEditItem(item);
    setEditForm({ name: item.name || "", description: item.description || "" });
  };

  const saveEdit = async () => {
    if (!editItem) return;
    try {
      await adminUpdate("communities", editItem.id, { name: editForm.name, description: editForm.description });
      showToast("Community updated!");
      setEditItem(null);
      load();
    } catch (e: any) {
      showToast(`Error: ${e.message}`, "danger");
    }
  };

  const filteredC = communities.filter(c => (c.name || "").toLowerCase().includes(search.toLowerCase()));
  const filteredP = posts.filter(p => (p.content || "").toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{ padding: "32px 36px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800 }}>Communities 🏛️</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 14, marginTop: 4 }}>{communities.length} communities · {posts.length} posts</p>
        </div>
        <div className="search-box" style={{ width: 260 }}>
          <span className="search-icon">🔍</span>
          <input className="input" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 24, background: "var(--bg-secondary)", borderRadius: 12, padding: 4, width: "fit-content" }}>
        {(["communities", "posts"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            style={{ padding: "8px 20px", borderRadius: 9, border: "none", cursor: "pointer", fontSize: 14, fontWeight: 600,
              background: tab === t ? "var(--bg-card)" : "transparent",
              color: tab === t ? "var(--text-primary)" : "var(--text-muted)",
              boxShadow: tab === t ? "0 2px 8px rgba(0,0,0,0.3)" : "none" }}>
            {t === "communities" ? "🏛️ Communities" : "💬 Posts"}
          </button>
        ))}
      </div>

      {tab === "communities" ? (
        <div className="table-container">
          <table>
            <thead><tr><th>Name</th><th>Description</th><th>Members</th><th>Created</th><th>Actions</th></tr></thead>
            <tbody>
              {loading ? Array(4).fill(0).map((_, i) => (
                <tr key={i}><td colSpan={5}><div className="skeleton" style={{ height: 20, borderRadius: 4 }} /></td></tr>
              )) : filteredC.map(c => (
                <tr key={c.id}>
                  <td><div style={{ fontWeight: 600 }}>{c.name}</div></td>
                  <td style={{ color: "var(--text-secondary)", fontSize: 13, maxWidth: 280 }}>
                    <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.description || "—"}</div>
                  </td>
                  <td><span className="badge badge-purple">{c.member_count || 0}</span></td>
                  <td style={{ fontSize: 12, color: "var(--text-muted)" }}>{c.created_at ? new Date(c.created_at).toLocaleDateString() : "—"}</td>
                  <td>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button className="btn-ghost" onClick={() => openEdit(c)} style={{ padding: "5px 10px", fontSize: 12 }}>✏️ Edit</button>
                      <button className="btn-danger" onClick={() => deleteCommunity(c.id, c.name)}>🗑️ Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead><tr><th>Content</th><th>Posted</th><th>Actions</th></tr></thead>
            <tbody>
              {loading ? Array(4).fill(0).map((_, i) => (
                <tr key={i}><td colSpan={3}><div className="skeleton" style={{ height: 20, borderRadius: 4 }} /></td></tr>
              )) : filteredP.map(p => (
                <tr key={p.id}>
                  <td style={{ maxWidth: 500 }}>
                    <div style={{ fontSize: 14, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.content || "—"}</div>
                    <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>{p.id.slice(0, 8)}…</div>
                  </td>
                  <td style={{ fontSize: 12, color: "var(--text-muted)" }}>{p.created_at ? new Date(p.created_at).toLocaleDateString() : "—"}</td>
                  <td><button className="btn-danger" onClick={() => deletePost(p.id)}>🗑️ Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Modal */}
      {editItem && (
        <div className="modal-overlay" onClick={() => setEditItem(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 style={{ fontWeight: 800, fontSize: 20, marginBottom: 24 }}>Edit Community ✏️</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", display: "block", marginBottom: 6 }}>Name</label>
                <input className="input" value={editForm.name} onChange={e => setEditForm(p => ({ ...p, name: e.target.value }))} />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", display: "block", marginBottom: 6 }}>Description</label>
                <textarea className="input" rows={3} value={editForm.description} onChange={e => setEditForm(p => ({ ...p, description: e.target.value }))} style={{ resize: "vertical" }} />
              </div>
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 28, justifyContent: "flex-end" }}>
              <button className="btn-ghost" onClick={() => setEditItem(null)}>Cancel</button>
              <button className="btn-primary" onClick={saveEdit}>💾 Save</button>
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
