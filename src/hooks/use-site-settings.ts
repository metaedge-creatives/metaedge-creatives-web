import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const defaults: Record<string, string> = {
  phone: "+1 (307) 310-7196",
  email: "info@metaedgecreatives.com",
  address: "312 W 2nd St Unit #A8985 Casper, WY 82601",
  whatsapp: "+13073107196",
  company_name: "MetaEdge Creatives",
  tagline: "Innovate, Create, Elevate",
};

export function useSiteSettings() {
  const { data } = useQuery<Record<string, string>>({
    queryKey: ["/api/settings"],
    staleTime: 60 * 1000,
  });

  const get = (key: string) => data?.[key] || defaults[key] || "";

  return { settings: data || defaults, get };
}

export function useProductsEnabled() {
  const q = useQuery({
    queryKey: ["site_settings", "products_module"],
    queryFn: async () => {
      const { data } = await supabase.from("site_settings").select("enabled").eq("key", "products_module").maybeSingle();
      return data?.enabled ?? false;
    },
    staleTime: 60_000,
  });
  return { enabled: q.data ?? false, loading: q.isLoading };
}

export async function setProductsEnabled(enabled: boolean) {
  const { error } = await supabase.from("site_settings").upsert({ key: "products_module", enabled, updated_at: new Date().toISOString() });
  if (error) throw error;
}

export function useInvalidateSettings() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: ["site_settings"] });
}
