// Client-side helper — calls the server-side admin API (which uses service_role key)
export async function adminDelete(table: string, id: string): Promise<void> {
  const res = await fetch('/api/admin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'delete', table, id }),
  });
  const json = await res.json();
  if (!res.ok || json.error) throw new Error(json.error || 'Delete failed');
}

export async function adminUpdate(table: string, id: string, data: Record<string, any>): Promise<void> {
  const res = await fetch('/api/admin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'update', table, id, data }),
  });
  const json = await res.json();
  if (!res.ok || json.error) throw new Error(json.error || 'Update failed');
}

export async function adminInsert(table: string, data: Record<string, any>): Promise<void> {
  const res = await fetch('/api/admin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'insert', table, id: 'new', data }),
  });
  const json = await res.json();
  if (!res.ok || json.error) throw new Error(json.error || 'Insert failed');
}
