
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://emqmkphmrhqslsfaehre.supabase.co';
const supabasePublishableKey = 'sb_publishable_iAialrxxnqGueVPi-qKHDg_NjDZ9eOv';

export const supabase = createClient(supabaseUrl, supabasePublishableKey);
