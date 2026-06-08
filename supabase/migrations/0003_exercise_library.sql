-- Global exercise library: bilingual, categorized, physio-reviewed exercises.
-- Apply via Supabase SQL editor or `supabase db push`.

CREATE TABLE IF NOT EXISTS public.exercise_library (
  id                    TEXT PRIMARY KEY,
  title_en              TEXT NOT NULL,
  title_bn              TEXT,
  category              TEXT NOT NULL,
  purpose               TEXT,
  purpose_bn            TEXT,
  starting_position     TEXT,
  starting_position_bn  TEXT,
  steps                 JSONB,
  steps_bn              JSONB,
  video_url             TEXT,
  gif_url               TEXT,
  thumbnail_url         TEXT,
  equipment             TEXT NOT NULL DEFAULT 'none',
  precautions           TEXT,
  precautions_bn        TEXT,
  default_sets          INTEGER NOT NULL DEFAULT 2,
  default_reps          INTEGER NOT NULL DEFAULT 10,
  default_hold_sec      INTEGER,
  difficulty            TEXT NOT NULL DEFAULT 'beginner' CHECK (difficulty IN ('beginner','intermediate','advanced')),
  source                TEXT NOT NULL DEFAULT 'global',
  created_by            UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS exercise_library_category_idx   ON public.exercise_library(category);
CREATE INDEX IF NOT EXISTS exercise_library_difficulty_idx ON public.exercise_library(difficulty);
CREATE INDEX IF NOT EXISTS exercise_library_source_idx     ON public.exercise_library(source);

ALTER TABLE public.exercise_library ENABLE ROW LEVEL SECURITY;

CREATE POLICY "exercise_library_select_all"
  ON public.exercise_library FOR SELECT
  USING (true);

CREATE POLICY "exercise_library_insert_own"
  ON public.exercise_library FOR INSERT
  WITH CHECK (created_by = auth.uid() OR created_by IS NULL);

CREATE POLICY "exercise_library_update_own"
  ON public.exercise_library FOR UPDATE
  USING (created_by = auth.uid());

CREATE POLICY "exercise_library_delete_own"
  ON public.exercise_library FOR DELETE
  USING (created_by = auth.uid());
