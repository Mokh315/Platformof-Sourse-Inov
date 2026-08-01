import { supabase, logAction } from './supabase'

/* ---------------- المسابقات ---------------- */
export const listCompetitions = () =>
  supabase.from('competitions').select('*').order('created_at', { ascending:false })

export const saveCompetition = async (row) => {
  const { data, error } = row.id
    ? await supabase.from('competitions').update(row).eq('id', row.id).select().single()
    : await supabase.from('competitions').insert(row).select().single()
  if (!error) await logAction(row.id ? 'تعديل مسابقة' : 'إنشاء مسابقة', 'competitions', data.id, data.title)
  return { data, error }
}

export const setCompetitionStatus = async (id, status) => {
  const r = await supabase.from('competitions').update({ status }).eq('id', id)
  await logAction('تغيير مرحلة', 'competitions', id, status)
  return r
}

// الاعتماد يمر عبر دالة قاعدة البيانات approve_results (مديرة الوحدة أو المشرف العام فقط)
export const publishResults = (id, published) =>
  supabase.rpc('approve_results', { p_competition: id, p_published: published })

/* ---------------- المشاركات ---------------- */
export const listSubmissions = (competitionId) =>
  supabase.from('submissions').select('*').eq('competition_id', competitionId).order('created_at')

export const createSubmission = async (row) => {
  const { count } = await supabase.from('submissions')
    .select('*', { count:'exact', head:true }).eq('competition_id', row.competition_id)
  const { data: c } = await supabase.from('competitions').select('code').eq('id', row.competition_id).single()
  row.code = `${(c?.code || 'SUB').split('-')[0]}-${String((count || 0) + 1).padStart(3, '0')}`
  const r = await supabase.from('submissions').insert(row).select().single()
  if (!r.error) await logAction('تسجيل مشاركة', 'submissions', r.data.id, `${row.code} — ${row.title}`)
  return r
}

export const screenSubmission = async (id, decision, note, userId) => {
  const r = await supabase.from('submissions').update({
    status: decision === 'in' ? 'screened_in' : 'screened_out',
    screened_by: userId, screened_at: new Date().toISOString(), screening_note: note
  }).eq('id', id)
  await logAction('قرار فرز', 'submissions', id, decision === 'in' ? 'قبول للتحكيم' : 'استبعاد: ' + note)
  return r
}

/* ---------------- التحكيم ---------------- */
export const listAssignments = (competitionId) =>
  supabase.from('assignments').select('*, submissions!inner(*), profiles:judge_id(full_name,dept)')
    .eq('submissions.competition_id', competitionId)

export const myAssignments = (judgeId) =>
  supabase.from('assignments').select('*, submissions(*)').eq('judge_id', judgeId)

export const setAssignments = async (submissionId, judgeIds, actorId) => {
  await supabase.from('assignments').delete().eq('submission_id', submissionId)
  const rows = judgeIds.map(j => ({ submission_id: submissionId, judge_id: j, assigned_by: actorId }))
  const r = rows.length ? await supabase.from('assignments').insert(rows) : { error:null }
  await logAction('إسناد تحكيم', 'submissions', submissionId, `${judgeIds.length} محكمين`)
  return r
}

export const saveEvaluation = async (submissionId, judgeId, scores, note) => {
  const r = await supabase.from('evaluations')
    .upsert({ submission_id: submissionId, judge_id: judgeId, scores, note }, { onConflict:'submission_id,judge_id' })
    .select().single()
  if (!r.error) await logAction('تسجيل تقييم', 'evaluations', r.data.id, `المجموع ${r.data.total}`)
  return r
}

export const results = (competitionId) =>
  supabase.from('submission_scores').select('*').eq('competition_id', competitionId).order('avg_score', { ascending:false })

/* ---------------- الشراكات ---------------- */
export const listPartners     = () => supabase.from('partners').select('*').order('name')
export const savePartner      = async (row) => {
  const r = row.id ? await supabase.from('partners').update(row).eq('id', row.id)
                   : await supabase.from('partners').insert(row)
  await logAction(row.id ? 'تعديل شريك' : 'إضافة شريك', 'partners', row.id, row.name)
  return r
}
export const listAgreements   = () => supabase.from('agreements').select('*, partners(name)').order('start_date', { ascending:false })
export const saveAgreement    = async (row) => {
  const r = row.id ? await supabase.from('agreements').update(row).eq('id', row.id)
                   : await supabase.from('agreements').insert(row)
  await logAction(row.id ? 'تعديل اتفاقية' : 'إضافة اتفاقية', 'agreements', row.id, row.title)
  return r
}
export const logCommunication = async (row) => {
  const r = await supabase.from('communications').insert(row)
  await logAction('تواصل مع شريك', 'partners', row.partner_id, `${row.channel} — ${row.summary}`)
  return r
}

/* ---------------- مرجعيات ---------------- */
export const listCriteria   = () => supabase.from('criteria').select('*').eq('active', true).order('ord')
export const listProfiles   = () => supabase.from('profiles').select('*, user_roles(role)').eq('is_active', true).order('full_name')
export const listCommittees = () => supabase.from('committees').select('*, head:head_id(full_name,dept)')
export const listKpis       = () => supabase.from('kpis').select('*')
export const listPhases     = () => supabase.from('plan_phases').select('*').order('ord')
export const listAudit      = (limit = 300) =>
  supabase.from('audit_log').select('*').order('created_at', { ascending:false }).limit(limit)
