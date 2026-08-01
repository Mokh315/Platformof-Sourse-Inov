import { useEffect, useState } from 'react'
import { listCompetitions, listSubmissions, listCriteria, listProfiles, listAssignments,
         myAssignments, setAssignments, saveEvaluation } from '../lib/api'
import { supabase } from '../lib/supabase'
import { useAuth } from '../components/Auth.jsx'
import { Card, Stat, Tag, Modal, Empty } from '../components/UI.jsx'

export default function Judging(){
  const { profile, can } = useAuth()
  const [comps, setComps] = useState([]); const [cid, setCid] = useState('')
  const [subs, setSubs] = useState([]); const [crit, setCrit] = useState([])
  const [asg, setAsg]   = useState([]); const [judges, setJudges] = useState([])
  const [form, setForm] = useState(null); const [scores, setScores] = useState({}); const [note, setNote] = useState('')
  const [mine, setMine] = useState([]); const [evals, setEvals] = useState([])

  const loadAll = async () => {
    if(!cid) return
    const [s, a, e] = await Promise.all([
      listSubmissions(cid), listAssignments(cid),
      supabase.from('evaluations').select('*')])
    setSubs(s.data || []); setAsg(a.data || []); setEvals(e.data || [])
    if(profile) myAssignments(profile.id).then(({ data }) => setMine(data || []))
  }
  useEffect(() => {
    listCompetitions().then(({ data }) => { setComps(data || []); setCid(data?.[0]?.id || '') })
    listCriteria().then(({ data }) => setCrit(data || []))
    listProfiles().then(({ data }) => setJudges((data || []).filter(p => p.user_roles?.some(r => r.role === 'judge'))))
  }, [])
  useEffect(() => { loadAll() }, [cid, profile])

  const maxScore = crit.reduce((s, c) => s + c.max_score, 0)
  const done = (subId, judgeId) => evals.some(e => e.submission_id === subId && e.judge_id === judgeId)
  const openForm = (sub) => {
    const ex = evals.find(e => e.submission_id === sub.id && e.judge_id === profile.id)
    setScores(ex?.scores || {}); setNote(ex?.note || ''); setForm(sub)
  }
  const save = async () => {
    if(Object.keys(scores).length < crit.length) return alert('يرجى تقييم جميع المعايير')
    const { error } = await saveEvaluation(form.id, profile.id, scores, note)
    if(error) return alert(error.message)
    setForm(null); loadAll()
  }
  const total = Object.values(scores).reduce((a, b) => a + Number(b), 0)

  /* ------- شاشة المحكّم ------- */
  if(can('judge') && !can('manager') && !can('head')) return (<>
    <h1>التحكيم</h1>
    <div className="grid g3">
      <Stat label="مسندة إليك" value={mine.length} />
      <Stat label="مكتملة" value={mine.filter(m => done(m.submission_id, profile.id)).length} color="var(--s3)" />
    </div>
    <Card title="المشاركات المسندة إليك" pad={false}>
      {mine.length ? <table><thead><tr><th>الرمز</th><th>العنوان</th><th>الحالة</th><th></th></tr></thead>
        <tbody>{mine.map(m => (
          <tr key={m.id}><td>{m.submissions?.code}</td><td><b>{m.submissions?.title}</b></td>
            <td>{done(m.submission_id, profile.id) ? <Tag kind="good">مُحكّمة</Tag> : <Tag kind="warn">بانتظار التحكيم</Tag>}</td>
            <td><button className="btn sm primary" onClick={() => openForm(m.submissions)}>فتح النموذج</button></td></tr>))}
        </tbody></table> : <Empty>لا توجد مشاركات مسندة إليك</Empty>}
    </Card>
    {form && <JudgeForm {...{ form, crit, scores, setScores, note, setNote, total, maxScore, save, close:() => setForm(null) }} />}
  </>)

  /* ------- شاشة الإدارة ------- */
  const eligible = subs.filter(s => ['screened_in','judged','winner'].includes(s.status))
  return (<>
    <h1>متابعة التحكيم</h1>
    <Card title="المشاركات المقبولة" pad={false} actions={
      <select value={cid} onChange={e => setCid(e.target.value)}>
        {comps.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select>}>
      <table><thead><tr><th>الرمز</th><th>العنوان</th><th>المحكمون</th><th>التقدم</th><th>إسناد</th></tr></thead>
        <tbody>{eligible.map(s => {
          const list = asg.filter(a => a.submission_id === s.id)
          const dn = list.filter(a => done(s.id, a.judge_id)).length
          return (<tr key={s.id}><td>{s.code}</td><td><b>{s.title}</b></td>
            <td>{list.map(a => <Tag key={a.id} kind={done(s.id, a.judge_id) ? 'good' : 'gray'}>{a.profiles?.full_name}</Tag>)}</td>
            <td>{dn} / {list.length}</td>
            <td><select multiple value={list.map(a => a.judge_id)} style={{ minWidth:180 }}
              onChange={async e => {
                const sel = [...e.target.selectedOptions].map(o => o.value)
                await setAssignments(s.id, sel, profile.id); loadAll()
              }}>
              {judges.map(j => <option key={j.id} value={j.id}>{j.full_name} — {j.dept}</option>)}
            </select></td></tr>) })}</tbody></table>
    </Card>
  </>)
}

function JudgeForm({ form, crit, scores, setScores, note, setNote, total, maxScore, save, close }){
  return (
    <Modal wide title="نموذج تحكيم الابتكارات" onClose={close}
      footer={<><button className="btn primary" onClick={save}>💾 اعتماد التقييم</button>
        <button className="btn" onClick={close}>إلغاء</button></>}>
      <dl className="kv">
        <dt>رقم الابتكار</dt><dd>{form.code}</dd>
        <dt>عنوان الابتكار</dt><dd>{form.title}</dd>
        <dt>اسم المتقدم/ة</dt><dd>{form.applicant_name}</dd>
        <dt>القسم</dt><dd>{form.dept}</dd>
      </dl>
      <details><summary>عرض ملخص الابتكار</summary><p className="muted">{form.abstract}</p></details>
      <table><thead><tr><th>المجال</th><th>المعيار</th><th>الدرجة (1—5)</th></tr></thead>
        <tbody>{crit.map(k => (
          <tr key={k.id}><td><b>{k.domain}</b></td><td className="muted">{k.body}</td>
            <td><div className="score-grid">{[1,2,3,4,5].map(v => (
              <label key={v}><input type="radio" name={k.id} checked={Number(scores[k.id]) === v}
                onChange={() => setScores({ ...scores, [k.id]:v })} /><span>{v}</span></label>))}</div></td></tr>))}
        </tbody></table>
      <div className="alert">المجموع: <b>{total} / {maxScore}</b></div>
      <div className="field"><label>ملاحظات المحكم</label>
        <textarea value={note} onChange={e => setNote(e.target.value)} /></div>
    </Modal>)
}
