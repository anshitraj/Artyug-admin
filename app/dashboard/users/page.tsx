"use client";
import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { adminDelete, adminUpdate } from "@/lib/admin-api";

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState<{msg: string; type: "success"|"danger"} | null>(null);
  const [editUser, setEditUser] = useState<any>(null);
  const [editForm, setEditForm] = useState({ username: "", display_name: "", bio: "", is_verified: false, is_premium: false });

  const showToast = (msg: string, type: "success"|"danger" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("profiles")
      .select("id,username,display_name,bio,artist_type,is_verified,is_premium,followers_count,artworks_count,created_at,location")
      .order("created_at", { ascending: false });
    setUsers(data || []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = users.filter(u =>
    (u.username || "").toLowerCase().includes(search.toLowerCase()) ||
    (u.display_name || "").toLowerCase().includes(search.toLowerCase())
  );

  const deleteUser = async (id: string, name: string) => {
    if (!confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    try {
      await adminDelete("profiles", id);
      showToast(`User "${name}" deleted.`, "danger");
      setUsers(prev => prev.filter(u => u.id !== id));
    } catch (e: any) {
      showToast(`Error: ${e.message}`, "danger");
    }
  };

  const openEdit = (u: any) => {
    setEditUser(u);
    setEditForm({ username: u.username || "", display_name: u.display_name || "", bio: u.bio || "", is_verified: u.is_verified || false, is_premium: u.is_premium || false });
  };

  const saveEdit = async () => {
    if (!editUser) return;
    try {
      await adminUpdate("profiles", editUser.id, editForm);
      showToast("User updated successfully!", "success");
      setEditUser(null);
      load();
    } catch (e: any) {
      showToast(`Error: ${e.message}`, "danger");
    }
  };

  const toggleVerified = async (u: any) => {
    const val = !u.is_verified;
    try {
      await adminUpdate("profiles", u.id, { is_verified: val });
      showToast(`${u.display_name || u.username} ${val ? "verified ✅" : "unverified"}`);
      setUsers(prev => prev.map(x => x.id === u.id ? { ...x, is_verified: val } : x));
    } catch (e: any) {
      showToast(`Error: ${e.message}`, "danger");
    }
  };

  return (
    <div style={{ padding: "32px 36px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800 }}>Users 👥</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 14, marginTop: 4 }}>{users.length} total users</p>
        </div>
        <div className="search-box" style={{ width: 280 }}>
          <span className="search-icon">🔍</span>
          <input className="input" placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>User</th><th>Type</th><th>Followers</th><th>Artworks</th><th>Status</th><th>Joined</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array(6).fill(0).map((_, i) => (
                <tr key={i}><td colSpan={7}><div className="skeleton" style={{ height: 20, borderRadius: 4 }} /></td></tr>
              ))
            ) : filtered.map(u => (
              <tr key={u.id}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div className="avatar">{(u.display_name || u.username || "?")[0].toUpperCase()}</div>
                    <div>
                      <div style={{ fontWeight: 600 }}>{u.display_name || "Unnamed"}</div>
                      <div style={{ fontSize: 12, color: "var(--text-muted)" }}>@{u.username || "—"}</div>
                    </div>
                  </div>
                </td>
                <td><span className="badge badge-purple">{u.artist_type || "user"}</span></td>
                <td style={{ color: "var(--text-secondary)" }}>{u.followers_count || 0}</td>
                <td style={{ color: "var(--text-secondary)" }}>{u.artworks_count || 0}</td>
                <td>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {u.is_verified && <span className="badge badge-success">✓ Verified</span>}
                    {u.is_premium && <span className="badge badge-warning">⭐ Premium</span>}
                    {!u.is_verified && !u.is_premium && <span className="badge badge-info">Regular</span>}
                  </div>
                </td>
                <td style={{ color: "var(--text-muted)", fontSize: 13 }}>
                  {u.created_at ? new Date(u.created_at).toLocaleDateString() : "—"}
                </td>
                <td>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn-ghost" onClick={() => openEdit(u)} style={{ padding: "5px 10px", fontSize: 12 }}>✏️ Edit</button>
                    <button className="btn-ghost" onClick={() => toggleVerified(u)} style={{ padding: "5px 10px", fontSize: 12 }}>
                      {u.is_verified ? "❌ Unverify" : "✅ Verify"}
                    </button>
                    <button className="btn-danger" onClick={() => deleteUser(u.id, u.display_name || u.username || u.id)}>🗑️ Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      {editUser && (
        <div className="modal-overlay" onClick={() => setEditUser(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 style={{ fontWeight: 800, fontSize: 20, marginBottom: 24 }}>Edit User ✏️</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {[["Username", "username"], ["Display Name", "display_name"], ["Bio", "bio"]].map(([label, key]) => (
                <div key={key}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", display: "block", marginBottom: 6 }}>{label}</label>
                  {key === "bio" ? (
                    <textarea className="input" rows={3} value={(editForm as any)[key]} onChange={e => setEditForm(prev => ({ ...prev, [key]: e.target.value }))} style={{ resize: "vertical" }} />
                  ) : (
                    <input className="input" value={(editForm as any)[key]} onChange={e => setEditForm(prev => ({ ...prev, [key]: e.target.value }))} />
                  )}
                </div>
              ))}
              <div style={{ display: "flex", gap: 20 }}>
                {[["is_verified", "✅ Verified"], ["is_premium", "⭐ Premium"]].map(([key, label]) => (
                  <label key={key} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 14 }}>
                    <input type="checkbox" checked={(editForm as any)[key]} onChange={e => setEditForm(prev => ({ ...prev, [key]: e.target.checked }))} />
                    {label}
                  </label>
                ))}
              </div>
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 28, justifyContent: "flex-end" }}>
              <button className="btn-ghost" onClick={() => setEditUser(null)}>Cancel</button>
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
