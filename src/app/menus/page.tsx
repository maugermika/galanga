import { supabase } from "@/lib/supabase";
import type { Menu, MenuSet, MenuSetItem, DailyMenu, DailyMenuItem } from "@/lib/supabase";
import MenusClient from "./MenusClient";

export const revalidate = 0;

export default async function MenusPage() {
  const { data: menus } = await supabase
    .from("menus")
    .select("*")
    .eq("available", true)
    .order("category", { ascending: true })
    .order("created_at", { ascending: false });

  const { data: sets } = await supabase
    .from("menu_sets")
    .select("*")
    .eq("available", true)
    .order("created_at", { ascending: false });

  let setsWithItems: (MenuSet & { items: Menu[] })[] = [];

  if (sets && sets.length > 0) {
    const { data: setItems } = await supabase
      .from("menu_set_items")
      .select("*, menu:menus(*)")
      .in(
        "set_id",
        sets.map((s: MenuSet) => s.id)
      );

    setsWithItems = (sets as MenuSet[]).map((set) => ({
      ...set,
      items: ((setItems as MenuSetItem[]) || [])
        .filter((si) => si.set_id === set.id && si.menu)
        .map((si) => si.menu as Menu),
    }));
  }

  const { data: dailyMenus } = await supabase
    .from("daily_menus")
    .select("*")
    .order("date", { ascending: true });

  let dailyMenusWithItems: (DailyMenu & { items: Menu[] })[] = [];

  if (dailyMenus && dailyMenus.length > 0) {
    const { data: dailyItems } = await supabase
      .from("daily_menu_items")
      .select("*, menu:menus(*)")
      .in(
        "daily_menu_id",
        dailyMenus.map((d: DailyMenu) => d.id)
      );

    dailyMenusWithItems = (dailyMenus as DailyMenu[]).map((dm) => ({
      ...dm,
      items: ((dailyItems as DailyMenuItem[]) || [])
        .filter((di) => di.daily_menu_id === dm.id && di.menu)
        .map((di) => di.menu as Menu),
    }));
  }

  return (
    <MenusClient
      menus={(menus as Menu[]) || []}
      sets={setsWithItems}
      dailyMenus={dailyMenusWithItems}
    />
  );
}
