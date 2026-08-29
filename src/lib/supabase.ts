import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Menu = {
  id: string;
  name: string;
  description: string;
  price: string;
  image_url: string | null;
  category: string;
  available: boolean;
  created_at: string;
};

export type MenuSet = {
  id: string;
  name: string;
  description: string;
  price: string;
  available: boolean;
  created_at: string;
};

export type MenuSetItem = {
  id: string;
  set_id: string;
  menu_id: string;
  menu?: Menu;
};

export type DailyMenu = {
  id: string;
  date: string;
  title: string;
  description: string;
  created_at: string;
};

export type DailyMenuItem = {
  id: string;
  daily_menu_id: string;
  menu_id: string;
  menu?: Menu;
};
