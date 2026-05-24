-- Assessment system v1: questions bank, assessments table, treatment_plans link.
-- Apply via Supabase SQL editor or `supabase db push`.

-- ============================================================
-- questions: global + therapist-owned question bank
-- ============================================================
CREATE TABLE IF NOT EXISTS public.questions (
  id              TEXT PRIMARY KEY,
  text_en         TEXT NOT NULL,
  text_bn         TEXT,
  answer_type     TEXT NOT NULL CHECK (answer_type IN (
                    'pain_scale','single_select','multi_select','yes_no','yes_no_unsure',
                    'number','duration','short_text','long_text','body_region','date'
                  )),
  options         JSONB,
  category        TEXT NOT NULL,
  is_red_flag     BOOLEAN NOT NULL DEFAULT false,
  red_flag_trigger JSONB,
  is_required     BOOLEAN NOT NULL DEFAULT false,
  sort_order      INT NOT NULL DEFAULT 0,
  owner_id        UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS questions_category_idx     ON public.questions(category);
CREATE INDEX IF NOT EXISTS questions_owner_idx        ON public.questions(owner_id);

ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "questions_select" ON public.questions;
CREATE POLICY "questions_select" ON public.questions
  FOR SELECT USING (owner_id IS NULL OR owner_id = auth.uid());

DROP POLICY IF EXISTS "questions_insert" ON public.questions;
CREATE POLICY "questions_insert" ON public.questions
  FOR INSERT WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS "questions_update" ON public.questions;
CREATE POLICY "questions_update" ON public.questions
  FOR UPDATE USING (owner_id = auth.uid());

DROP POLICY IF EXISTS "questions_delete" ON public.questions;
CREATE POLICY "questions_delete" ON public.questions
  FOR DELETE USING (owner_id = auth.uid());


-- ============================================================
-- assessments: one row per intake, multiple per patient
-- ============================================================
CREATE TABLE IF NOT EXISTS public.assessments (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id           UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  therapist_id         UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  chief_complaint      TEXT,
  answers              JSONB NOT NULL DEFAULT '{}'::jsonb,
  red_flags_triggered  TEXT[] NOT NULL DEFAULT '{}',
  notes                TEXT,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS assessments_patient_idx   ON public.assessments(patient_id);
CREATE INDEX IF NOT EXISTS assessments_therapist_idx ON public.assessments(therapist_id);

ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "assessments_owner_all" ON public.assessments;
CREATE POLICY "assessments_owner_all" ON public.assessments
  FOR ALL USING (therapist_id = auth.uid()) WITH CHECK (therapist_id = auth.uid());


-- ============================================================
-- treatment_plans: link to source assessment
-- ============================================================
ALTER TABLE public.treatment_plans
  ADD COLUMN IF NOT EXISTS assessment_id UUID REFERENCES public.assessments(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS treatment_plans_assessment_idx ON public.treatment_plans(assessment_id);
