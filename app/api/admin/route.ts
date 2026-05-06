import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase-admin';

// Single unified admin API — all destructive/update operations go through here
// Uses service_role key → bypasses RLS completely

export async function POST(req: NextRequest) {
  let admin;
  try {
    admin = createAdminClient();
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }

  const body = await req.json();
  const { action, table, id, data } = body;

  if (!action || !table || !id) {
    return NextResponse.json({ error: 'Missing action, table, or id' }, { status: 400 });
  }

  // Allowed tables whitelist
  const ALLOWED_TABLES = ['profiles', 'paintings', 'orders', 'communities', 'community_posts', 'advertisements'];
  if (!ALLOWED_TABLES.includes(table)) {
    return NextResponse.json({ error: 'Table not allowed' }, { status: 403 });
  }

  try {
    if (action === 'delete') {
      const { error } = await admin.from(table).delete().eq('id', id);
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ success: true });
    }

    if (action === 'update') {
      if (!data) return NextResponse.json({ error: 'Missing data for update' }, { status: 400 });
      const { error } = await admin.from(table).update(data).eq('id', id);
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ success: true });
    }

    if (action === 'insert') {
      if (!data) return NextResponse.json({ error: 'Missing data for insert' }, { status: 400 });
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { error } = await admin.from(table).insert(data);
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
