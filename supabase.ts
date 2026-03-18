import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://dwfspmrbuvqqgdodnghd.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR3ZnNwbXJidXZxcWdkb2RuZ2hkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM0ODAyNzIsImV4cCI6MjA4OTA1NjI3Mn0.EqE4fRgr860Td0XI9kJoq_4b1Zewvoo3VhWyov6RzP0';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
