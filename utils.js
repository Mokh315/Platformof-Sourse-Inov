export const fmtDate = d => d ? new Date(d).toLocaleDateString('ar-SA-u-ca-gregory-nu-latn',
  { year:'numeric', month:'2-digit', day:'2-digit' }) : '—'
export const money = n => (Number(n) || 0).toLocaleString('en-US')
export const pct = (a,b) => b ? Math.round(a / b * 100) : 0

export const COMP_STATUS = { draft:'مسودة', announced:'معلنة', open:'التسجيل مفتوح', screening:'الفرز',
  judging:'التحكيم', results:'النتائج', closed:'مغلقة' }
export const SUB_STATUS = { submitted:'مُستلمة — بانتظار الفرز', screened_in:'مقبولة للتحكيم',
  screened_out:'مستبعدة', judged:'تم التحكيم', winner:'فائزة' }
export const PARTNER_STATE = { prospect:'جهة مستهدفة', contacted:'تم التواصل', negotiating:'قيد التفاوض',
  signed:'موقّعة', active:'شراكة فعّالة' }
export const PARTNER_CAT = { gov:'جهة حكومية', private:'جهة خاصة', nonprofit:'جهة غير ربحية', edu:'جهة تعليمية' }

/** تصدير أي جدول إلى CSV بترميز يدعم العربية في Excel */
export function exportCSV(name, rows){
  const csv = rows.map(r => r.map(c => {
    const v = c == null ? '' : String(c)
    return /[",\n]/.test(v) ? '"' + v.replace(/"/g,'""') + '"' : v
  }).join(',')).join('\n')
  const blob = new Blob(['﻿' + csv], { type:'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob); a.download = name + '.csv'; a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 500)
}
