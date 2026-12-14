import { supabase } from "./supabase";

export async function loadAccountAlias(user) {
  const alias = user?.user_metadata?.void_name;
  if (typeof alias === "string" && alias.trim()) return alias.trim();
  const { data, error } = await supabase.from("profiles").select("void_name").eq("id", user.id).maybeSingle();
  if (error) throw error;
  return typeof data?.void_name === "string" ? data.void_name.trim() : "";
}
