CREATE TABLE public.nar_reflections (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL,
 layer smallint NOT NULL CHECK (layer BETWEEN 1 AND 7),
 day date NOT NULL DEFAULT CURRENT_DATE,
 repaired boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.nar_reflections TO authenticated;
GRANT ALL ON public.nar_reflections TO service_role;
ALTER TABLE public.nar_reflections ENABLE ROW LEVEL SECURITY;
CREATE POLICY nar_reflections_select ON public.nar_reflections FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY nar_reflections_insert ON public.nar_reflections FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY nar_reflections_update ON public.nar_reflections FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY nar_reflections_delete ON public.nar_reflections FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE INDEX nar_reflections_user_day_idx ON public.nar_reflections (user_id, day DESC);