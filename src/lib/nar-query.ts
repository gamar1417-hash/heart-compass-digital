import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function narQuery(userId: string) {
  return queryOptions({
    queryKey: ["private-nar-reflections", userId],
    queryFn: async () => {
      const { data, error } = await supabase.from("nar_reflections")
        .select("id, layer, day, repaired").eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}