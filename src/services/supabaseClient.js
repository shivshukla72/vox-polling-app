import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.SUPABASE_URL;
const supabasePublishableKey = import.meta.env.SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabasePublishableKey) {
	throw new Error(
		'Missing Supabase environment variables. Check SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in .env.local.',
	);
}

export const supabase = createClient(supabaseUrl, supabasePublishableKey);
