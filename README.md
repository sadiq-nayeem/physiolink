# PhysioLink BD

A mobile-first Progressive Web App for physiotherapists in Bangladesh to manage patients and share exercise plans via WhatsApp.

## Features

- **Therapist Dashboard**: Overview of patients and quick actions
- **Patient Management**: Add, edit, and delete patients
- **Exercise Library**: Create and manage exercises with YouTube videos
- **Assessment Forms**: Record pain levels, goals, mobility, and red flags
- **Treatment Plans**: Create personalized exercise plans for patients
- **WhatsApp Sharing**: Share treatment plans with patients via WhatsApp
- **Public Patient View**: Patients can view exercises and track progress without login
- **PWA**: Installable on mobile devices, works offline

## Tech Stack

- **Frontend**: React + Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Backend/Database**: Supabase (PostgreSQL, Auth)
- **PWA**: vite-plugin-pwa

## Setup Instructions

### 1. Clone and Install

```bash
cd physiolink-bd
npm install
```

### 2. Setup Supabase

1. Go to https://supabase.com and sign up (free)
2. Create a new project named "physiolink-bd"
3. Choose Singapore region (closest to Bangladesh)
4. Wait for provisioning (~2 minutes)

### 3. Get Supabase Credentials

1. Go to Settings → API
2. Copy Project URL and anon key

### 4. Configure Environment Variables

Create `.env.local` file in the project root:

```bash
cp .env.example .env.local
```

Edit `.env.local` and add your Supabase credentials:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 5. Setup Database Schema

1. Go to SQL Editor in Supabase dashboard
2. Run the SQL from `database-schema.sql` (see below)

### 6. Run Development Server

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

## Database Schema SQL

```sql
-- Profiles table (therapists)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Patients table
CREATE TABLE patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  condition TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Exercises table
CREATE TABLE exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  youtube_url TEXT,
  description TEXT,
  default_sets INTEGER DEFAULT 3,
  default_reps INTEGER DEFAULT 10,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Treatment plans table
CREATE TABLE treatment_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  share_token UUID DEFAULT gen_random_uuid() UNIQUE NOT NULL,
  assessment_data JSONB,
  exercises JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Compliance logs table
CREATE TABLE compliance_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID REFERENCES treatment_plans(id) ON DELETE CASCADE NOT NULL,
  exercise_title TEXT NOT NULL,
  completed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX patients_therapist_idx ON patients(therapist_id);
CREATE INDEX exercises_therapist_idx ON exercises(therapist_id);
CREATE INDEX treatment_plans_patient_idx ON treatment_plans(patient_id);
CREATE INDEX treatment_plans_token_idx ON treatment_plans(share_token);
CREATE INDEX compliance_logs_plan_idx ON compliance_logs(plan_id);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE treatment_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Therapists can view own patients" ON patients
  FOR SELECT USING (therapist_id IN (SELECT id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Therapists can insert own patients" ON patients
  FOR INSERT WITH CHECK (therapist_id = auth.uid());

CREATE POLICY "Therapists can update own patients" ON patients
  FOR UPDATE USING (therapist_id = auth.uid());

CREATE POLICY "Therapists can delete own patients" ON patients
  FOR DELETE USING (therapist_id = auth.uid());

CREATE POLICY "Therapists can view own exercises" ON exercises
  FOR SELECT USING (therapist_id = auth.uid());

CREATE POLICY "Therapists can insert own exercises" ON exercises
  FOR INSERT WITH CHECK (therapist_id = auth.uid());

CREATE POLICY "Therapists can update own exercises" ON exercises
  FOR UPDATE USING (therapist_id = auth.uid());

CREATE POLICY "Therapists can delete own exercises" ON exercises
  FOR DELETE USING (therapist_id = auth.uid());

CREATE POLICY "Therapists can view own treatment plans" ON treatment_plans
  FOR SELECT USING (
    patient_id IN (SELECT id FROM patients WHERE therapist_id = auth.uid())
  );

CREATE POLICY "Therapists can insert own treatment plans" ON treatment_plans
  FOR INSERT WITH CHECK (
    patient_id IN (SELECT id FROM patients WHERE therapist_id = auth.uid())
  );

CREATE POLICY "Public can insert compliance logs" ON compliance_logs
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Therapists can view compliance for own plans" ON compliance_logs
  FOR SELECT USING (
    plan_id IN (SELECT id FROM treatment_plans
      WHERE patient_id IN (SELECT id FROM patients WHERE therapist_id = auth.uid()))
  );
```

## Building for Production

```bash
npm run build
```

The built files will be in `dist/` directory. Deploy to Vercel, Netlify, or any static hosting service.

## Mobile Testing

1. Run `npm run dev`
2. Find your local IP address (e.g., 192.168.1.100:5173)
3. Open on your mobile phone and test the PWA features

## License

MIT
