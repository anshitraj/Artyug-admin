"use client";
import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { adminUpdate, adminDelete, adminInsert } from "@/lib/admin-api";

// This page controls what's featured/shown on Artyug's homepage
// by toggling is_boosted and is_for_sale on paintings, and is_verified/is_premium on profiles

export default function HomepagePage() {
  const [featured, setFeatured] = useState<any[]>([]);
  const [allArtworks, setAllArtworks] = useState<any[]>([]);
  const [bannerAds, setBannerAds] = useState<any[]>([]);
  const [toast, setToast] = useState<{msg: string; type: "success"|"danger"} | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [addingAd, setAddingAd] = useState(false);
  const [adForm, setAdForm] = useState({ title: "", description: "", image_url: "", link_url: "", is_active: true });

  const showToast = (msg: string, type: "success"|"danger" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const load = useCallback(async () => {
    setLoading(true);
    const [boosted, all, ads] = await Promise.all([
      supabase.from("paintings").select("id,title,image_url,price,is_boosted,artist_id,status").eq("is_boosted", true).order("created_at", { ascending: false }),
      supabase.from("paintings").select("id,title,image_url,price,is_boosted,status").order("created_at", { ascending: false }).limit(50),
      supabase.from("advertisements").select("*").order("created_at", { ascending: false }),
    ]);
    setFeatured(boosted.data || []);
    setAllArtworks(all.data || []);
    setBannerAds(ads.data || []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggleBoost = async (a: any) => {
    const val = !a.is_boosted;
    try {
      await adminUpdate("paintings", a.id, { is_boosted: val });
      showToast(val ? `"${a.title}" added to homepage! 🚀` : `"${a.title}" removed from homepage.`, val ? "success" : "danger");
      load();
    } catch (e: any) {
      showToast(`Error: ${e.message}`, "danger");
    }
  };

  const removeFromFeatured = async (a: any) => {
    try {
      await adminUpdate("paintings", a.id, { is_boosted: false });
      showToast(`"${a.title}" removed from homepage.`, "danger");
      load();
    } catch (e: any) {
      showToast(`Error: ${e.message}`, "danger");
    }
  };

  const deleteAd = async (id: string) => {
    if (!confirm("Remove this advertisement?")) return;
    try {
      await adminDelete("advertisements", id);
      showToast("Ad removed.", "danger");
      load();
    } catch (e: any) {
      showToast(`Error: ${e.message}`, "danger");
    }
  };

  const saveAd = async () => {
    try {
      await adminInsert("advertisements", adForm);
      showToast("Ad added to homepage!");
      setAddingAd(false);
      setAdForm({ title: "", description: "", image_url: "", link_url: "", is_active: true });
      load();
    } catch (e: any) {
      showToast(`Error: ${e.message}`, "danger");
    }
  };

  const filteredAll = allArtworks.filter(a => (a.title || "").toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{ padding: "32px 36px" }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800 }}>Homepage Control 🏠</h1>
        <p style={{ color: "var(--text-secondary)", fontSize: 14, marginTop: 6 }}>
          Manage what's featured on the Artyug homepage — boosted artworks appear in the featured section.
        </p>
      </div>

      {/* Currently featured */}
      <section style={{ marginBottom: 40 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>🚀 Currently Featured ({featured.length})</h2>
        </div>
        {loading ? (
          <div style={{ display: "flex", gap: 16 }}>
            {Array(4).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ width: 160, height: 180, borderRadius: 12 }} />)}
          </div>
        ) : featured.length === 0 ? (
          <div style={{ padding: "32px", textAlign: "center", color: "var(--text-muted)", background: "var(--bg-card)", borderRadius: 12, border: "1px dashed var(--border)" }}>
            No artworks featured. Boost artworks below to feature them on the homepage.
          </div>
        ) : (
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            {featured.map(a => (
              <div key={a.id} className="card" style={{ width: 160, overflow: "hidden", position: "relative" }}>
                <div style={{ height: 110, background: "var(--bg-secondary)", overflow: "hidden" }}>
                  {a.image_url
                    ? <img src={a.image_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={e => { (e.target as any).style.display = "none"; }} />
                    : <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 }}>🖼️</div>}
                  <div style={{ position: "absolute", top: 8, right: 8 }}>
                    <span className="badge badge-warning" style={{ fontSize: 10 }}>🚀 Featured</span>
                  </div>
                </div>
                <div style={{ padding: 12 }}>
                  <div style={{ fontWeight: 600, fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginBottom: 8 }}>{a.title}</div>
                  <button className="btn-danger" onClick={() => removeFromFeatured(a)} style={{ width: "100%", padding: "5px 8px", fontSize: 12, textAlign: "center" }}>
                    ✕ Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* All artworks — boost toggle */}
      <section style={{ marginBottom: 40 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>🖼️ All Artworks — Feature Control</h2>
          <div className="search-box" style={{ width: 240 }}>
            <span className="search-icon">🔍</span>
            <input className="input" placeholder="Search artworks..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>
        <div className="table-container">
          <table>
            <thead><tr><th>Artwork</th><th>Price</th><th>Status</th><th>Homepage</th><th>Action</th></tr></thead>
            <tbody>
              {filteredAll.map(a => (
                <tr key={a.id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 38, height: 38, borderRadius: 6, overflow: "hidden", flexShrink: 0, background: "var(--bg-secondary)" }}>
                        {a.image_url ? <img src={a.image_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={e => { (e.target as any).style.display = "none"; }} /> : "🖼️"}
                      </div>
                      <div style={{ fontWeight: 600, fontSize: 14, maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.title}</div>
                    </div>
                  </td>
                  <td>{a.price ? `₹${a.price.toLocaleString()}` : "—"}</td>
                  <td><span className={`badge ${a.status === "active" ? "badge-success" : "badge-warning"}`}>{a.status || "draft"}</span></td>
                  <td>
                    {a.is_boosted
                      ? <span className="badge badge-warning">🚀 Featured</span>
                      : <span style={{ color: "var(--text-muted)", fontSize: 13 }}>Not featured</span>}
                  </td>
                  <td>
                    <button
                      onClick={() => toggleBoost(a)}
                      className={a.is_boosted ? "btn-danger" : "btn-primary"}
                      style={{ padding: "5px 12px", fontSize: 12 }}>
                      {a.is_boosted ? "✕ Unfeature" : "🚀 Feature"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Advertisements */}
      <section>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>📢 Advertisements ({bannerAds.length})</h2>
          <button className="btn-primary" onClick={() => setAddingAd(true)} style={{ padding: "8px 16px", fontSize: 13 }}>+ Add Ad</button>
        </div>
        <div className="table-container">
          <table>
            <thead><tr><th>Title</th><th>Description</th><th>Link</th><th>Active</th><th>Actions</th></tr></thead>
            <tbody>
              {bannerAds.length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: "center", color: "var(--text-muted)", padding: "24px" }}>No advertisements</td></tr>
              ) : bannerAds.map(ad => (
                <tr key={ad.id}>
                  <td style={{ fontWeight: 600 }}>{ad.title || "—"}</td>
                  <td style={{ color: "var(--text-secondary)", fontSize: 13 }}>{ad.description || "—"}</td>
                  <td><a href={ad.link_url} target="_blank" rel="noreferrer" style={{ color: "var(--accent)", fontSize: 13 }}>{ad.link_url ? "Open ↗" : "—"}</a></td>
                  <td>{ad.is_active ? <span className="badge badge-success">Active</span> : <span className="badge badge-danger">Inactive</span>}</td>
                  <td><button className="btn-danger" onClick={() => deleteAd(ad.id)}>🗑️ Remove</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add Ad Modal */}
      {addingAd && (
        <div className="modal-overlay" onClick={() => setAddingAd(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 style={{ fontWeight: 800, fontSize: 20, marginBottom: 24 }}>Add Advertisement 📢</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {[["Title", "title"], ["Description", "description"], ["Image URL", "image_url"], ["Link URL", "link_url"]].map(([label, key]) => (
                <div key={key}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", display: "block", marginBottom: 6 }}>{label}</label>
                  <input className="input" value={(adForm as any)[key]} onChange={e => setAdForm(p => ({ ...p, [key]: e.target.value }))} />
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 24, justifyContent: "flex-end" }}>
              <button className="btn-ghost" onClick={() => setAddingAd(false)}>Cancel</button>
              <button className="btn-primary" onClick={saveAd}>➕ Add Ad</button>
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
