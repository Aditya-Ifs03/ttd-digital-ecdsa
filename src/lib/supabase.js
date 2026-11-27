import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = url && key ? createClient(url, key) : null;

function ensureClient() {
  if (!supabase)
    throw new Error("Supabase belum dikonfigurasi. Cek file .env lalu restart npm run dev.");
  return supabase;
}

export async function fetchPublicKeys() {
  const { data, error } = await ensureClient()
    .from("public_keys")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function publishPublicKey(name, publicKeyPem) {
  const { error } = await ensureClient()
    .from("public_keys")
    .insert({ name, public_key_pem: publicKeyPem });
  if (error) throw error;
}