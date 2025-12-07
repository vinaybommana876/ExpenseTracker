// supabaseClient.ts
import 'react-native-url-polyfill/auto'; // required for RN
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

// load these from env or hardcode temporarily (not recommended for production)
const SUPABASE_URL = process.env.SUPABASE_URL ?? 'https://jthrnojjznnefavjquwy.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY ?? 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp0aHJub2pqem5uZWZhdmpxdXd5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ3OTIwNTcsImV4cCI6MjA4MDM2ODA1N30.bKHirqZuEnarXh08R19b9fOTKh1em7sB-NBwZBOjgvE';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    persistSession: true,
    detectSessionInUrl: false,
    // @ts-ignore next line if you want to hide TS error
    // (but this does nothing if the library doesn't actually use it)
    autoConfirm: true,
  } as any,
});
