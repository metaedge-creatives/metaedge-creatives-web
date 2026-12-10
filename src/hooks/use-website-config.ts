import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { mergeWebsiteConfig, type WebsiteConfig } from '@/lib/website-config';
export function useWebsiteConfig() {
  return useQuery({ queryKey: ['website_config'], staleTime: 60_000, queryFn: async () => {
    const { data, error } = await supabase.from('site_settings').select('value').eq('key', 'website_editor').maybeSingle();
    if (error) throw error;
    return mergeWebsiteConfig(data?.value as Partial<WebsiteConfig> | undefined);
  }});
}
