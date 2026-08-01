-- ============================================================================
--  البيانات الأولية — مستخرجة من ملفات وحدة الأعمال الابتكارية بكلية العلوم
--  نفّذ هذا الملف بعد schema.sql
--  ملاحظة: أعضاء الوحدة يُدرجون في جدول مؤقت staff_seed، وعند أول تسجيل دخول
--  للعضو بالبريد الجامعي يُربط تلقائياً بملفه التعريفي (انظر دالة link_staff).
-- ============================================================================

create table if not exists staff_seed (
  email text primary key, full_name text, dept text, job_title text, committee_name text, roles text[]
);

insert into staff_seed(email, full_name, dept, job_title, committee_name, roles) values
  ('dean@qu.edu.sa', 'د. سلطان بن سليمان العضيبي', 'عمادة الكلية', 'عميد كلية العلوم — المشرف العام على الوحدة', null, ARRAY['supervisor']::text[]),
  ('n.almutairi@qu.edu.sa', 'د. نجاة بنت بندر المطيري', 'قسم الرياضيات', 'مديرة الوحدة', null, ARRAY['manager']::text[]),
  ('m.altami@qu.edu.sa', 'د. منى بنت صالح الطامي', 'قسم الأحياء', 'عضو اللجنة العلمية والاستشارية', 'اللجنة العلمية والاستشارية', ARRAY['judge']::text[]),
  ('i.alnasr@qu.edu.sa', 'د. إبراهيم بن سليمان النصر', 'قسم الأحياء', 'رئيس اللجنة العلمية والاستشارية', 'اللجنة العلمية والاستشارية', ARRAY['head','judge']::text[]),
  ('d.alhuwaikim@qu.edu.sa', 'د. دلال بنت عبدالله الحويكم', 'قسم الرياضيات', 'عضو لجنة تطوير المشاريع والابتكار', 'لجنة تطوير المشاريع والابتكار', ARRAY['head','judge']::text[]),
  ('a.alaskari@qu.edu.sa', 'د. علاء العسكري', 'قسم الرياضيات', 'عضو لجنة البرامج والتدريب', 'لجنة البرامج والتدريب', ARRAY['judge']::text[]),
  ('a.alrashidi@qu.edu.sa', 'د. علياء بنت هليل الرشيدي', 'قسم الفيزياء', 'عضو لجنة الشراكات والدعم المؤسسي', 'لجنة الشراكات والدعم المؤسسي', ARRAY['partnerships']::text[]),
  ('a.mostafa@qu.edu.sa', 'د. أيمن محمد مصطفى', 'قسم الفيزياء', 'رئيس لجنة تطوير المشاريع والابتكار', 'لجنة تطوير المشاريع والابتكار', ARRAY['head','judge']::text[]),
  ('l.allahib@qu.edu.sa', 'د. لمياء بنت عبدالله اللهيب', 'قسم الكيمياء', 'عضو اللجنة العلمية والاستشارية', 'اللجنة العلمية والاستشارية', ARRAY['judge']::text[]),
  ('a.younis@qu.edu.sa', 'د. علاء الدين يونس', 'قسم الكيمياء', 'عضو لجنة البرامج والتدريب', 'لجنة البرامج والتدريب', ARRAY['judge']::text[]),
  ('m.saber@qu.edu.sa', 'د. محمد صابر عليوه', 'قسم الإحصاء', 'عضو لجنة الشراكات والدعم المؤسسي', 'لجنة الشراكات والدعم المؤسسي', ARRAY['judge','partnerships']::text[]),
  ('s.beih@qu.edu.sa', 'د. سلطانة بيه', 'قسم الإحصاء', 'عضو لجنة تطوير المشاريع والابتكار', 'لجنة تطوير المشاريع والابتكار', ARRAY['judge']::text[]),
  ('m.almokhtar@qu.edu.sa', 'د. محمد المختار', 'قسم الرياضيات', 'رئيس لجنة الشراكات والدعم المؤسسي — مشرف نادي الطلاب', 'لجنة الشراكات والدعم المؤسسي', ARRAY['head','partnerships','judge']::text[]),
  ('d.atta@qu.edu.sa', 'د. دعاء إبراهيم عطا', 'قسم الرياضيات', 'رئيسة لجنة البرامج والتدريب — مشرفة نادي الطالبات', 'لجنة البرامج والتدريب', ARRAY['head','judge']::text[])
on conflict (email) do nothing;

-- اللجان الفرعية الأربع ومهامها
insert into committees(name, color, head_tasks, member_tasks) values
  ('اللجنة العلمية والاستشارية', '#2a78d6', ARRAY['قيادة اللجنة في دراسة المبادرات ومشاريع المشاركات المقدمة','وضع منهجيات التقييم العلمي للمقترحات الابتكارية','رفع التوصيات لمديرة الوحدة بشأن المشاريع المعتمدة','دعم ومساندة اللجان الأخرى عند الحاجة بما يضمن تكامل الجهود وتحقيق أهداف الوحدة']::text[], ARRAY['المشاركة في تقييم المبادرات والأفكار الابتكارية وفق معايير اللجنة المعتمدة','تقديم المشورة الفنية والعلمية المتخصصة','المشاركة في اجتماعات اللجنة ورفع التوصيات','دعم ومساندة اللجان الأخرى عند الحاجة']::text[]),
  ('لجنة الشراكات والدعم المؤسسي', '#2a78d6', ARRAY['بناء شراكات استراتيجية مع جهات داعمة وممولة','التنسيق مع مؤسسات داخلية وخارجية لدعم مشاريع الوحدة','متابعة فرص التمويل والمنح والأوقاف ذات العلاقة بالابتكار وريادة الأعمال','تطوير اتفاقيات تعاون تخدم ريادة الأعمال والابتكار','دعم ومساندة اللجان الأخرى عند الحاجة']::text[], ARRAY['حصر الجهات المحتملة للشراكات والدعم المؤسسي','إعداد المراسلات والملفات والتنسيق مع الجهات الخارجية','متابعة تفعيل الشراكات القائمة والمساهمة في تطويرها','ربط المبادرات والمشاريع الابتكارية بجهات الدعم']::text[]),
  ('لجنة البرامج والتدريب', '#2a78d6', ARRAY['تصميم البرامج التدريبية وورش العمل في ريادة الأعمال والابتكار','إعداد الخطة التدريبية السنوية ومتابعة تنفيذها','التنسيق مع المدربين والجهات المانحة للشهادات','قياس أثر البرامج التدريبية على المستفيدين']::text[], ARRAY['تنفيذ ومتابعة البرامج التدريبية وورش العمل','توثيق حضور المتدربين وإصدار الشهادات','جمع تقييمات المستفيدين ورفع التقارير']::text[]),
  ('لجنة تطوير المشاريع والابتكار', '#2a78d6', ARRAY['احتضان الأفكار الابتكارية وتطويرها إلى مشاريع قابلة للتنفيذ','الإشراف على مسابقات الابتكار ومعارض المشاريع','متابعة تسجيل الملكية الفكرية وبراءات الاختراع','ربط المشاريع الواعدة بحاضنات الأعمال']::text[], ARRAY['مراجعة المشاريع المقدمة وتقديم التغذية الراجعة للمبتكرين','متابعة مراحل تطوير كل مشروع','دعم فرق الطلبة في إعداد نماذج العمل والعروض']::text[]);

-- معايير التحكيم العشرة (نموذج تحكيم الابتكارات المعتمد)
insert into criteria(ord, domain, body, max_score) values
  (1, 'العنوان', 'مدى ملاءمة عنوان الابتكار وارتباطه بالفكرة', 5),
  (2, 'المِلكية', 'وجود الحقوق المِلكية الفكرية للابتكار', 5),
  (3, 'الفكرة', 'مدى وضوح المشكلة الأساسية التي صنعت فكرة الابتكار', 5),
  (4, 'وضوح الأهداف', 'وضوح الأسس العلمية التي استندت إليها فكرة الابتكار', 5),
  (5, 'التنفيذية', 'مدى وضوح خطوات تنفيذ فكرة الابتكار', 5),
  (6, 'النتائج', 'عرض النتائج الرئيسية لفكرة الابتكار بصريًا باستخدام الصور والرسومات التي توضح المخطط الرئيسي للمنتج', 5),
  (7, 'المرجعية', 'مدى الاطلاع على الابتكارات والدراسات العلمية المستخدمة في فكرة الابتكار', 5),
  (8, 'الفئة المستهدفة', 'وضوح الفئة المستهدفة من الابتكار ومدى ملاءمة فكرة الابتكار على الفئة المستهدفة', 5),
  (9, 'الفائدة', 'مدى فائدة تطبيق الابتكار (اقتصاديًا — اجتماعيًا — خدميًا)', 5),
  (10, 'العرض والمناقشة', 'مدى وضوح عرض الفكرة ومدى الإبداع والتميز في عرضها ومواكبتها للتطورات الحديثة', 5);

-- جهات الشراكة والرعاية
insert into partners(name, category, region, address, website, email, partnership_type, status, note) values
  ('هيئة المنشآت الصغيرة والمتوسطة (منشآت)', 'gov'::partner_cat, 'الرياض', 'الرياض — حي النخيل — طريق الملك فهد', 'https://www.monshaat.gov.sa', 'Info@monshaat.gov.sa', 'تمويلية + تشغيلية + تدريب', 'signed'::partner_state, 'التواصل عبر نموذج الموقع'),
  ('مدينة الملك عبدالعزيز للعلوم والتقنية (KACST)', 'gov'::partner_cat, 'الرياض', 'الرياض — طريق الإمام سعود بن عبدالعزيز', 'https://www.kacst.edu.sa', 'info@kacst.edu.sa', 'بحثية + احتضان + دعم ابتكار', 'negotiating'::partner_state, ''),
  ('وزارة الاتصالات وتقنية المعلومات', 'gov'::partner_cat, 'الرياض', 'الرياض — حي النخيل', 'https://www.mcit.gov.sa', '', 'برامج تدريب + دعم رقمي', 'contacted'::partner_state, 'التواصل عبر نموذج مخاطبة الوزير'),
  ('صندوق تنمية الموارد البشرية (هدف)', 'gov'::partner_cat, 'الرياض', 'الرياض — حي المغرزات', 'https://www.hrdf.org.sa', 'info@hrdf.org.sa', 'دعم تدريب وتوظيف', 'contacted'::partner_state, ''),
  ('وزارة الاستثمار', 'gov'::partner_cat, 'الرياض', 'الرياض — مركز الملك عبدالله المالي (KAFD)', 'https://www.misa.gov.sa', 'InvestorCare@misa.gov.sa', 'ربط بالمستثمرين + دعم الشركات الناشئة', 'prospect'::partner_state, ''),
  ('هيئة الحكومة الرقمية', 'gov'::partner_cat, 'الرياض', 'الرياض', 'https://dga.gov.sa', 'ecare@dga.gov.sa', 'مشاريع تقنية وابتكار حكومي', 'prospect'::partner_state, ''),
  ('شركة STC', 'private'::partner_cat, 'الرياض', 'الرياض — طريق الملك عبدالعزيز', 'https://www.stc.com.sa', '', 'رعاية (InspireU) + تدريب + احتضان', 'negotiating'::partner_state, 'يوجد نموذج طلب رعاية على الموقع'),
  ('شركة مايكروسوفت السعودية', 'private'::partner_cat, 'الرياض', 'الرياض — مركز الملك عبدالله المالي', 'https://www.microsoft.com/sa', '', 'تدريب تقني + دعم مشاريع', 'contacted'::partner_state, ''),
  ('أرامكو السعودية', 'private'::partner_cat, 'الظهران', 'الظهران', 'https://www.aramco.com', '', 'تمويل + برامج ابتكار', 'prospect'::partner_state, ''),
  ('سابك (SABIC)', 'private'::partner_cat, 'الرياض', 'الرياض — حي العليا', 'https://www.sabic.com', '', 'دعم صناعي + رعاية', 'prospect'::partner_state, ''),
  ('البنك الأهلي السعودي', 'private'::partner_cat, 'جدة', 'جدة — حي الروضة', 'https://www.alahli.com', 'customercare@alahli.com', 'رعاية + تمويل', 'contacted'::partner_state, ''),
  ('بنك الراجحي', 'private'::partner_cat, 'الرياض', 'الرياض — طريق الملك فهد', 'https://www.alrajhibank.com.sa', 'care@alrajhibank.com.sa', 'رعاية + دعم مالي', 'signed'::partner_state, ''),
  ('مؤسسة مسك', 'nonprofit'::partner_cat, 'الرياض', 'الرياض — حي عرقة', 'https://misk.org.sa', '', 'تدريب + إرشاد + برامج شباب', 'negotiating'::partner_state, ''),
  ('جامعة القصيم (مركز الابتكار)', 'gov'::partner_cat, 'القصيم', 'بريدة — طريق الملك عبدالعزيز', 'https://www.qu.edu.sa', 'info@qu.edu.sa', 'معرفية + احتضان', 'active'::partner_state, 'شريك داخلي رئيسي'),
  ('وزارة الموارد البشرية — فرع القصيم', 'gov'::partner_cat, 'القصيم', 'بريدة — حي الصفراء', 'https://hrsd.gov.sa', 'info@hrsd.gov.sa', 'تدريب وتوظيف', 'contacted'::partner_state, ''),
  ('غرفة القصيم التجارية', 'gov'::partner_cat, 'القصيم', 'بريدة — طريق الملك عبدالعزيز', 'https://www.qcc.org.sa', 'info@qcc.org.sa', 'ربط أعمال', 'signed'::partner_state, ''),
  ('أمانة منطقة القصيم', 'gov'::partner_cat, 'القصيم', 'بريدة — حي الصفراء', 'https://www.qassim.gov.sa', 'info@qassim.gov.sa', 'دعم مشاريع مجتمعية', 'contacted'::partner_state, ''),
  ('منشآت — مركز دعم المنشآت بالقصيم', 'gov'::partner_cat, 'القصيم', 'بريدة', 'https://www.monshaat.gov.sa', 'info@monshaat.gov.sa', 'تمويل + استشارات', 'active'::partner_state, ''),
  ('دواجن الوطنية', 'private'::partner_cat, 'القصيم', 'القصيم — غرب بريدة', 'https://www.alwatania.sa', 'info@alwatania.sa', 'رعاية + تدريب', 'negotiating'::partner_state, ''),
  ('أسواق العثيم', 'private'::partner_cat, 'القصيم', 'بريدة', 'https://www.othaimmarkets.com', 'info@othaimmarkets.com', 'رعاية + تسويق', 'signed'::partner_state, 'راعي معرض بصمة إنجاز'),
  ('مصرف الراجحي — القصيم', 'private'::partner_cat, 'القصيم', 'بريدة — طريق الملك عبدالعزيز', 'https://www.alrajhibank.com.sa', 'care@alrajhibank.com.sa', 'تمويل + رعاية', 'contacted'::partner_state, ''),
  ('البنك الأهلي السعودي — بريدة', 'private'::partner_cat, 'القصيم', 'بريدة', 'https://www.alahli.com', 'customercare@alahli.com', 'دعم مالي', 'prospect'::partner_state, ''),
  ('شركة أسمنت القصيم', 'private'::partner_cat, 'القصيم', 'عيون الجواء — القصيم', 'https://www.qcc.com.sa', 'info@qcc.com.sa', 'دعم صناعي', 'contacted'::partner_state, ''),
  ('الشركة الدوائية السعودية (SPIMACO)', 'private'::partner_cat, 'القصيم', 'القصيم', 'https://www.spimaco.com.sa', 'info@spimaco.com.sa', 'دعم تمويلي / رعاية / معرفي / تدريبي وتشغيلي / دعم الابتكار', 'negotiating'::partner_state, 'يوجّه الخطاب إلى: إدارة المسؤولية الاجتماعية أو إدارة العلاقات المؤسسية'),
  ('جمعيات التنمية الأهلية (بريدة/عنيزة)', 'nonprofit'::partner_cat, 'القصيم', 'عدة مواقع', '', 'info@dev.org.sa', 'دعم مجتمعي', 'prospect'::partner_state, 'البريد عام — يختلف حسب الجمعية'),
  ('منصة سواعد', 'nonprofit'::partner_cat, 'القصيم', 'القصيم', 'https://sawaed.org', 'info@sawaed.org', 'متطوعين وتنظيم', 'active'::partner_state, 'تنظيم متطوعي المعرض'),
  ('الكلية التقنية ببريدة', 'edu'::partner_cat, 'القصيم', 'بريدة', 'https://tvtc.gov.sa', 'info@tvtc.gov.sa', 'تدريب', 'contacted'::partner_state, ''),
  ('معهد ريادة (فرع القصيم)', 'edu'::partner_cat, 'القصيم', 'بريدة', 'https://www.riyadah.com.sa', 'info@riyadah.com.sa', 'دعم مشاريع', 'negotiating'::partner_state, '');

-- مؤشرات الأداء (خطة الشراكات والدعم المؤسسي)
insert into kpis(name, target, unit, source, manual_value) values
  ('عدد الشركاء', 10, 'جهة', 'partners_active', 0),
  ('عدد الاتفاقيات', 7, 'اتفاقية', 'agreements_active', 0),
  ('حجم التمويل', 300000, 'ريال', 'funding', 0),
  ('عدد البرامج المشتركة', 5, 'برنامج', 'programs', 3),
  ('عدد المشاريع المدعومة', 10, 'مشروع', 'supported', 6);

-- مراحل خطة الشراكات
insert into plan_phases(ord, name, period, status, items) values
  (1, 'المرحلة 1: التحليل والتخطيط', 'شهر 1', 'done', ARRAY['تحديد الاحتياجات (تمويل، تدريب، احتضان)','إعداد قائمة أولية بـ 15 جهة مستهدفة','تصنيف الجهات: حكومية / خاصة / غير ربحية']::text[]),
  (2, 'المرحلة 2: تصميم عروض الشراكة', 'شهر 2', 'done', ARRAY['إعداد كتيب الشراكات: الرؤية والقيمة المضافة','تحديد أنواع الشراكات (ذهبية — فضية — استراتيجية)']::text[]),
  (3, 'المرحلة 3: التواصل وبناء العلاقات', 'شهر 3–5', 'active', ARRAY['إرسال خطابات رسمية والزيارات الميدانية','عقد اجتماعات تعريفية','تنظيم ملتقى شركاء','توقيع 5–10 مذكرات تفاهم']::text[]),
  (4, 'المرحلة 4: التنفيذ والتفعيل', 'شهر 6–12', 'active', ARRAY['رعاية فعاليات ريادة الأعمال','برنامج احتضان بالشراكة مع جهة صناعية','برامج تدريبية مشتركة','دعم مشاريع طلابية','مسابقات الابتكار']::text[]),
  (5, 'المرحلة 5: التقييم والاستدامة', 'مستمر', 'todo', ARRAY['قياس الأثر','تحسين الشراكات','تجديد الاتفاقيات']::text[]);

-- ربط عضو هيئة التدريس ببياناته عند أول دخول
create or replace function link_staff() returns trigger
language plpgsql security definer as $$
declare s staff_seed%rowtype; c uuid; r text;
begin
  select * into s from staff_seed where lower(email) = lower(new.email);
  if found then
    select id into c from committees where name = s.committee_name;
    update profiles set full_name = s.full_name, dept = s.dept, job_title = s.job_title, committee_id = c
      where id = new.id;
    delete from user_roles where user_id = new.id;
    foreach r in array s.roles loop
      insert into user_roles(user_id, role) values (new.id, r::app_role) on conflict do nothing;
    end loop;
  end if;
  return new;
end; $$;
create trigger link_staff_after_profile after insert on profiles
  for each row execute function link_staff();
