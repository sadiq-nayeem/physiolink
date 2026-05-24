// Generates SQL INSERTs for global question bank.
// Usage: node supabase/seed_questions.mjs > supabase/seed_questions.sql
// Then run output in Supabase SQL editor or psql.

import { QUESTION_BANK } from '../src/data/questionBank.js'

const sqlString = (v) => v == null ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`
const sqlJsonb  = (v) => v == null ? 'NULL' : `'${JSON.stringify(v).replace(/'/g, "''")}'::jsonb`
const sqlBool   = (v) => v ? 'true' : 'false'

console.log('-- Global question bank seed. Idempotent via ON CONFLICT.')
console.log('BEGIN;')
for (const q of QUESTION_BANK) {
  console.log(`INSERT INTO public.questions (id, text_en, text_bn, answer_type, options, category, is_red_flag, red_flag_trigger, is_required, sort_order, owner_id) VALUES (`
    + `${sqlString(q.id)}, `
    + `${sqlString(q.text_en)}, `
    + `${sqlString(q.text_bn)}, `
    + `${sqlString(q.answer_type)}, `
    + `${sqlJsonb(q.options)}, `
    + `${sqlString(q.category)}, `
    + `${sqlBool(q.is_red_flag)}, `
    + `${sqlJsonb(q.red_flag_trigger)}, `
    + `${sqlBool(q.is_required)}, `
    + `${q.sort_order}, `
    + `NULL`
    + `) ON CONFLICT (id) DO UPDATE SET text_en = EXCLUDED.text_en, text_bn = EXCLUDED.text_bn, answer_type = EXCLUDED.answer_type, options = EXCLUDED.options, category = EXCLUDED.category, is_red_flag = EXCLUDED.is_red_flag, red_flag_trigger = EXCLUDED.red_flag_trigger, is_required = EXCLUDED.is_required, sort_order = EXCLUDED.sort_order;`)
}
console.log('COMMIT;')
