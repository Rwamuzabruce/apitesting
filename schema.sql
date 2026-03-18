-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Users Table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  api_key TEXT UNIQUE NOT NULL,
  plan TEXT DEFAULT 'free',
  allowed_movies INTEGER DEFAULT 20,
  allowed_series INTEGER DEFAULT 10,
  domain TEXT DEFAULT '',
  extra_domains JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  status TEXT DEFAULT 'active',
  last_api_call TIMESTAMPTZ
);

-- Movies Table
CREATE TABLE IF NOT EXISTS movies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  firebase_id TEXT UNIQUE,
  title TEXT NOT NULL,
  genre TEXT NOT NULL,
  type TEXT NOT NULL,
  description TEXT,
  isPremium BOOLEAN DEFAULT false,
  duration INTEGER DEFAULT 0,
  thumbnailUrl TEXT,
  videoUrl TEXT,
  downloadUrl TEXT,
  trailerUrl TEXT,
  trendingScore INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Series Table
CREATE TABLE IF NOT EXISTS series (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  firebase_id TEXT UNIQUE,
  title TEXT NOT NULL,
  genre TEXT NOT NULL,
  type TEXT,
  description TEXT,
  year INTEGER,
  rating NUMERIC,
  seasons JSONB DEFAULT '[]'::jsonb,
  isPremium BOOLEAN DEFAULT false,
  thumbnailUrl TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- API Logs Table
CREATE TABLE IF NOT EXISTS api_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id UUID REFERENCES users(id),
  partner_email TEXT,
  endpoint TEXT,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Transactions Table
CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id UUID REFERENCES users(id),
  partner_email TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  transaction_ref TEXT,
  payment_method TEXT,
  comment TEXT,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger to automatically create a user in public.users when a new user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (id, email, name, api_key, plan, allowed_movies, allowed_series, domain, extra_domains, status)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', new.email, 'Free User'),
    'cmdb_' || encode(gen_random_bytes(16), 'hex'),
    'free',
    20,
    10,
    '',
    '[]'::jsonb,
    'active'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
