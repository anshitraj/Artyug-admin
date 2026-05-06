import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  username: string | null;
  display_name: string | null;
  bio: string | null;
  profile_picture_url: string | null;
  artist_type: string | null;
  is_verified: boolean;
  is_premium: boolean;
  followers_count: number;
  following_count: number;
  artworks_count: number;
  location: string | null;
  website: string | null;
  created_at: string;
};

export type Painting = {
  id: string;
  artist_id: string;
  title: string;
  description: string | null;
  medium: string | null;
  price: number | null;
  is_for_sale: boolean;
  is_sold: boolean;
  image_url: string;
  status: string | null;
  category: string | null;
  views_count: number;
  created_at: string;
  is_boosted: boolean;
};

export type Order = {
  id: string;
  artwork_id: string | null;
  artwork_title: string | null;
  buyer_id: string;
  buyer_name: string | null;
  seller_id: string | null;
  seller_name: string | null;
  amount: number | null;
  status: string;
  payment_method: string | null;
  created_at: string;
};

export type Community = {
  id: string;
  name: string;
  description: string | null;
  created_by: string;
  member_count: number;
  created_at: string;
};
