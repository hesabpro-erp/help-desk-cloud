import { createSchema, db, run, one } from './db.js';
import { hashPassword } from './auth.js';

let s = 20260218;
const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayAgo = (n, h = 9) => { const d = new Date(); d.setDate(d.getDate() - n); d.setHours(h, ri(0, 59), 0, 0); return d.toISOString().slice(0, 19).replace('T', ' '); };

const AGENTS = [
  ['منى عبد الرحمن', 'mona@daamcloud.app', '0100 441 2277', 'مديرة الدعم', 'فريق أول', 'tm-1.jpg', '2022-03-14', 18],
  ['كريم مصطفى', 'karim@daamcloud.app', '0100 552 3388', 'موظف دعم', 'فريق الدردشة', 'tm-2.jpg', '2023-01-09', 22],
  ['سلمى يوسف', 'salma@daamcloud.app', '0111 663 4499', 'موظفة دعم', 'فريق البريد', 'tm-3.jpg', '2023-07-02', 20],
  ['أحمد الشاذلي', 'ahmed@daamcloud.app', '0122 774 5511', 'مطور دعم', 'فريق تقني', 'tm-4.jpg', '2022-11-21', 12],
  ['نور حسن', 'nour@daamcloud.app', '0128 885 6622', 'قائدة فريق', 'فريق أول', 'tm-5.jpg', '2024-02-05', 16],
  ['طارق عبد الله', 'tarek@daamcloud.app', '0106 996 7733', 'موظف دعم', 'فريق الواتساب', 'tm-6.jpg', '2024-09-18', 24],
];

const NAMES = ['هدى الشريف', 'محمود عادل', 'ريم القحطاني', 'سامي فؤاد', 'دينا منصور', 'يوسف الحسيني', 'ليلى صبري', 'عمر الجندي',
  'نهى كمال', 'خالد الأنصاري', 'سارة زكي', 'أيمن رشدي', 'مريم الديب', 'باسم حجازي', 'فاطمة العزبي', 'زياد شوقي',
  'إيمان لطفي', 'حسام الدين', 'رنا مرسي', 'مصطفى عرفة', 'جنى سليمان', 'عمرو بدر', 'شيماء فتحي', 'وليد النجار'];
const COMPANIES = ['شركة النيل للتجارة', 'مؤسسة أفق', 'متجر لمسة', 'أكاديمية سطر', 'مطاعم البركة', 'شركة رِواق', 'معامل الضوء', 'بنك القاهرة الجديد'];
const CITIES = ['القاهرة', 'الجيزة', 'الإسكندرية', 'أسيوط', 'المنصورة', 'طنطا', 'أسوان', 'بورسعيد'];
const TIERS = ['أساسي', 'متقدم', 'مؤسسي'];

const CATS = ['مشكلة دخول', 'استفسار دفع', 'خطأ بالتطبيق', 'طلب ميزة', 'أخرى'];
const CHANNELS = ['بريد', 'دردشة', 'واتساب', 'الموقع'];
const PRIORITIES = ['عاجل', 'مرتفع', 'عادي', 'منخفض'];

const SUBJECTS = {
  'مشكلة دخول': ['لا أستطيع تسجيل الدخول بعد تغيير كلمة المرور', 'رمز التحقق لا يصل على الهاتف', 'الحساب مقفل بعد محاولات كثيرة', 'نسيت البريد المسجل بالحساب', 'تسجيل الدخول يرجّعني لصفحة الدخول'],
  'استفسار دفع': ['الدفع تم مرتين ولم يظهر الاشتراك', 'فاتورة الشهر الماضي بمبلغ غير صحيح', 'لماذا رُفضت بطاقتي في الدفع؟', 'طلب استرداد مبلغ الاشتراك السنوي', 'الخصم الترويجي لم يُطبق على الفاتورة'],
  'خطأ بالتطبيق': ['التطبيق يغلق عند فتح التقارير', 'شاشة بيضاء بعد آخر تحديث', 'الملف المرفق لا يُحمَّل على الأندرويد', 'تنبيهات لا تظهر على الآيفون', 'بطء شديد عند فتح قائمة التذاكر'],
  'طلب ميزة': ['إضافة تصدير التقارير إلى Excel', 'تخصيص حقول التذكرة', 'إشعار واتساب عند الرد', 'تقسيم الفريق حسب الفروع', 'وضع ليلي للوحة التحكم'],
  'أخرى': ['استفسار عن اتفاقية الخدمة', 'طلب تدريب للفريق', 'تحديث بيانات الشركة', 'سؤال عن نسخة الفاتورة الضريبية', 'طلب إضافة مستخدم جديد'],
};

const REPLIES = [
  'أهلاً بك، شكراً لتواصلك. جارٍ التحقق من الحساب الآن وسأوافيك بالنتيجة خلال دقائق.',
  'تم استلام طلبك وتحويله للفريق التقني، رقم المتابعة معك في هذه التذكرة.',
  'أرسلنا لك رابط إعادة تعيين كلمة المرور على بريدك المسجل، برجاء تأكيد استلامه.',
  'راجعنا الفاتورة وتبيّن وجود عملية مكررة، سيتم الاسترداد خلال ٣ أيام عمل.',
  'نحتاج صورة من رسالة الخطأ لتحديد السبب، وإن أمكن وقت حدوثها.',
  'تم إصلاح المشكلة في التحديث 2.4.1، برجاء تحديث التطبيق وتجربة مرة أخرى.',
];

const ARTICLE_TITLES = [
  'كيف تعيد تعيين كلمة المرور في خطوات', 'حل مشكلة رمز التحقق الذي لا يصل', 'استرجاع الحساب عند نسيان البريد',
  'الفرق بين كلمة المرور ورمز الدخول السريع', 'تفعيل التحقق بخطوتين للفريق', 'ماذا تفعل عندما يُقفل الحساب',
  'إصلاح الدفع المكرر واسترداد المبلغ', 'قراءة الفاتورة الشهرية بسهولة', 'إضافة بطاقة جديدة أو تغييرها',
  'لماذا تُرفض البطاقة عند الدفع', 'تفعيل الخصم الترويجي على الاشتراك', 'طلب فاتورة ضريبية',
  'التطبيق يغلق فجأة: خطوات الحل', 'شاشة بيضاء بعد التحديث', 'رفع الملفات الكبيرة من الموبايل',
  'تفعيل التنبيهات على الآيفون والأندرويد', 'تسريع لوحة التحكم عند بطء الشبكة', 'رسائل الخطأ الشائعة ومعانيها',
  'تصدير التقارير إلى ملف', 'ربط البريد الإلكتروني بصندوق التذاكر', 'إعداد اتفاقية الخدمة لأول مرة',
  'إنشاء رد جاهز واستخدامه', 'أتمتة توزيع التذاكر على الفريق', 'قياس رضا العملاء بعد الإغلاق',
];

function seedDatabase() {
  createSchema();
  db.exec(`DELETE FROM users; DELETE FROM settings; DELETE FROM agents; DELETE FROM customers; DELETE FROM tickets;
    DELETE FROM messages; DELETE FROM sla; DELETE FROM articles; DELETE FROM macros; DELETE FROM automations; DELETE FROM csat;`);

  AGENTS.forEach((a, i) => run('INSERT INTO agents (id,name,email,phone,role,team,photo,hired_at,capacity,status) VALUES (?,?,?,?,?,?,?,?,?,?)',
    i + 1, a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], i === 5 ? 'في إجازة' : 'متاح'));

  NAMES.forEach((n, i) => run('INSERT INTO customers (id,name,email,phone,company,city,tier,photo,since) VALUES (?,?,?,?,?,?,?,?,?)',
    i + 1, n, `client${i + 1}@example.com`, `010${ri(1, 9)} ${ri(100, 999)} ${ri(1000, 9999)}`,
    pick(COMPANIES), pick(CITIES), pick(TIERS), `cu-${i + 1}.jpg`, `202${ri(2, 5)}-0${ri(1, 9)}-1${ri(0, 9)}`));

  const statuses = [];
  for (let i = 0; i < 31; i++) statuses.push('مفتوح');
  for (let i = 0; i < 16; i++) statuses.push('قيد الرد');
  for (let i = 0; i < 58; i++) statuses.push('بانتظار العميل');
  for (let i = 0; i < 122; i++) statuses.push('محلول');
  for (let i = 0; i < 33; i++) statuses.push('مغلق');

  const rows = [];
  statuses.forEach((st, i) => {
    const cat = pick(CATS);
    const openish = st === 'مفتوح' || st === 'قيد الرد';
    const age = openish ? ri(0, 9) : st === 'بانتظار العميل' ? ri(3, 24) : ri(10, 90);
    const created = dayAgo(age, ri(7, 20));
    const fr = openish && rnd() < 0.18 ? null : ri(2, 45);
    const resolved = ['محلول', 'مغلق'].includes(st) ? dayAgo(Math.max(0, age - ri(0, 2)), ri(9, 21)) : null;
    rows.push({
      ref: `HD-${2500 + i}`, subject: pick(SUBJECTS[cat]), customer_id: ri(1, NAMES.length),
      agent_id: ri(1, AGENTS.length), channel: pick(CHANNELS), priority: pick(PRIORITIES),
      status: st, category: cat, created_at: created, first_response_min: fr, resolved_at: resolved,
      photo: `cat-${['login', 'payment', 'app', 'kb'][CATS.indexOf(cat) % 4]}.jpg`,
    });
  });

  const answered = rows.filter((r) => r.first_response_min != null);
  let diff = 12 * answered.length - answered.reduce((a, r) => a + r.first_response_min, 0);
  let k = 0;
  while (diff !== 0 && k < 100000) {
    const r = answered[k % answered.length];
    const step = diff > 0 ? 1 : -1;
    if (r.first_response_min + step >= 2 && r.first_response_min + step <= 45) { r.first_response_min += step; diff -= step; }
    k++;
  }

  rows.forEach((r) => run(`INSERT INTO tickets (ref,subject,customer_id,agent_id,channel,priority,status,category,created_at,first_response_min,resolved_at,satisfaction,photo)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`, r.ref, r.subject, r.customer_id, r.agent_id, r.channel, r.priority, r.status, r.category,
    r.created_at, r.first_response_min, r.resolved_at, null, r.photo));

  rows.slice(0, 60).forEach((r) => {
    const t = one('SELECT id FROM tickets WHERE ref = ?', r.ref);
    const c = one('SELECT name FROM customers WHERE id = ?', r.customer_id);
    run('INSERT INTO messages (ticket_id,side,author,body,created_at) VALUES (?,?,?,?,?)', t.id, 'عميل', c.name, r.subject + ' — التفاصيل مرفقة في الرسالة الأولى.', r.created_at);
    run('INSERT INTO messages (ticket_id,side,author,body,created_at) VALUES (?,?,?,?,?)', t.id, 'فريق', 'منى عبد الرحمن', pick(REPLIES), r.created_at);
    if (rnd() < 0.6) run('INSERT INTO messages (ticket_id,side,author,body,created_at) VALUES (?,?,?,?,?)', t.id, 'عميل', c.name, 'شكراً، جربت الخطوات وسأبلغكم بالنتيجة.', r.created_at);
  });

  [['عاجل', 15, 4, 2], ['مرتفع', 30, 8, 4], ['عادي', 60, 24, 9], ['منخفض', 240, 72, 5]]
    .forEach(([p, f, h, b], i) => run('INSERT INTO sla (id,priority,first_response_min,resolution_hours,breaches,compliance) VALUES (?,?,?,?,?,?)',
      i + 1, p, f, h, b, Math.round((100 - (b / 260) * 100) * 10) / 10));

  const photos = ['kb-library.jpg', 'kb-shelf.jpg', 'kb-router.jpg', 'kb-login.jpg', 'kb-receipt.jpg', 'kb-laptop.jpg'];
  for (let i = 0; i < 86; i++) {
    const bi = i % ARTICLE_TITLES.length;
    const base = ARTICLE_TITLES[bi];
    const title = i < ARTICLE_TITLES.length ? base : `${base} — الجزء ${Math.floor(i / ARTICLE_TITLES.length) + 1}`;
    // the titles are written in blocks of six: login, billing, app bugs, features
    const CAT_FIX = {
      'تفعيل التنبيهات على الآيفون والأندرويد': CATS[3],
      'ربط البريد الإلكتروني بصندوق التذاكر': CATS[4],
      'إعداد اتفاقية الخدمة لأول مرة': CATS[4],
      'تصدير التقارير إلى ملف': CATS[3],
      'قياس رضا العملاء بعد الإغلاق': CATS[3],
    };
    const cat = CAT_FIX[base] || CATS[Math.min(4, Math.floor(bi / 6))];
    run('INSERT INTO articles (ref,title,category,views,helpful,updated_at,photo,status) VALUES (?,?,?,?,?,?,?,?)',
      `KB-${100 + i}`, title, cat, ri(120, 4200), ri(8, 240), dayAgo(ri(1, 120), 11), i < 6 ? photos[i] : '', i % 17 === 0 ? 'مسودة' : 'منشور');
  }

  [['إعادة تعيين كلمة المرور', 'مشكلة دخول', 'أهلاً {الاسم}، أرسلنا لك رابط إعادة التعيين على {البريد}. الرابط صالح ٣٠ دقيقة.', 412],
    ['استرداد مبلغ مكرر', 'استفسار دفع', 'تم تسجيل طلب الاسترداد للمبلغ {المبلغ}، ويظهر في حسابك خلال ٣ أيام عمل.', 168],
    ['طلب صورة الخطأ', 'خطأ بالتطبيق', 'لحل المشكلة أسرع، أرسل لنا صورة للشاشة وإصدار التطبيق ونوع الجهاز.', 233],
    ['إغلاق تذكرة منجزة', 'أخرى', 'سعداء بحل المشكلة. سأغلق التذكرة الآن، ويمكنك الرد لإعادة فتحها في أي وقت.', 901],
    ['تحويل للفريق التقني', 'خطأ بالتطبيق', 'حوّلنا التذكرة للفريق التقني، وسيتم الرد خلال ٤ ساعات عمل.', 344],
    ['تأكيد استلام الطلب', 'أخرى', 'استلمنا طلبك رقم {المرجع} وسيتم الرد خلال ساعة عمل واحدة.', 1280],
    ['طلب فاتورة ضريبية', 'استفسار دفع', 'الفاتورة الضريبية تُصدر خلال ٢٤ ساعة على البريد المسجل.', 96],
    ['شرح اتفاقية الخدمة', 'أخرى', 'اتفاقية الخدمة تغطي أوقات الرد لكل أولوية، والتفاصيل في صفحة الاتفاقية.', 74],
    ['دعوة لتدريب الفريق', 'طلب ميزة', 'لدينا جلسة تدريب أسبوعية، أرسل عدد المستخدمين والمواعيد المناسبة.', 51],
    ['إضافة مستخدم', 'مشكلة دخول', 'أضفنا المستخدم على حسابكم، وسيصل رابط التفعيل على بريده.', 187],
    ['متابعة بانتظار العميل', 'أخرى', 'ننتظر ردك على الاستفسار السابق، وسنغلق التذكرة بعد ٤٨ ساعة بدون رد.', 620],
    ['تصعيد لمدير الدعم', 'أخرى', 'صعّدنا التذكرة لمدير الدعم لمتابعة الحالة شخصياً.', 39]]
    .forEach(([t, c, b, u], i) => run('INSERT INTO macros (id,title,category,body,uses,owner) VALUES (?,?,?,?,?,?)', i + 1, t, c, b, u, pick(AGENTS)[0]));

  [['توزيع التذاكر العاجلة على الفريق الأول', 'أولوية = عاجل', 'إسناد تلقائي + إشعار على الواتساب', 1842, 'مفعّل'],
    ['إغلاق تلقائي بعد ٤٨ ساعة بلا رد', 'الحالة = بانتظار العميل لمدة ٤٨ ساعة', 'إغلاق + استبيان رضا', 964, 'مفعّل'],
    ['ترحيب تلقائي للتذاكر الجديدة', 'تذكرة جديدة من الموقع', 'رد فوري برقم التذكرة', 2310, 'مفعّل'],
    ['تصعيد تجاوز اتفاقية الخدمة', 'تجاوز وقت أول رد', 'إشعار قائد الفريق', 318, 'مفعّل'],
    ['وسم تذاكر الدفع', 'تحتوي كلمة «فاتورة» أو «استرداد»', 'إضافة وسم مالي', 742, 'مفعّل'],
    ['طلب تقييم بعد الحل', 'الحالة = محلول', 'إرسال استبيان رضا', 1508, 'مفعّل'],
    ['تحويل أخطاء التطبيق للتقني', 'الفئة = خطأ بالتطبيق', 'إسناد لفريق تقني', 421, 'متوقف'],
    ['تجميع تذاكر نفس العميل', 'نفس العميل خلال ساعة', 'دمج في تذكرة واحدة', 206, 'متوقف']]
    .forEach(([n, t, a, r, st], i) => run('INSERT INTO automations (id,name,trigger_text,action_text,runs,status,last_run) VALUES (?,?,?,?,?,?,?)', i + 1, n, t, a, r, st, dayAgo(ri(0, 3), ri(8, 22))));

  const resolvedTickets = db.prepare("SELECT id FROM tickets WHERE status IN ('محلول','مغلق') ORDER BY id LIMIT 120").all();
  const comments = ['خدمة سريعة وواضحة، شكراً.', 'تم الحل من أول رد.', 'الرد متأخر قليلاً لكن النتيجة جيدة.', 'ما زالت المشكلة متكررة.',
    'الفريق متعاون جداً.', 'أحتاج متابعة أخرى.', 'تجربة ممتازة هذه المرة.', 'الخطوات كانت واضحة وسهلة.'];
  resolvedTickets.forEach((t, i) => {
    const score = i < 112 ? (i % 3 === 0 ? 4 : 5) : ri(1, 3);
    run('INSERT INTO csat (ticket_id,score,comment,day) VALUES (?,?,?,?)', t.id, score, pick(comments), dayAgo(ri(0, 28), ri(9, 20)));
  });

  [['brand_name', 'دعم كلاود'], ['support_phone', '0100 774 2211'], ['support_email', 'support@daamcloud.app'],
    ['csat_target', '95'], ['work_hours', '٩ ص — ٦ م، الأحد إلى الخميس'], ['footer_note', 'بيانات تجريبية للعرض.']]
    .forEach(([k, v]) => run('INSERT INTO settings (key,value) VALUES (?,?)', k, v));

  run('INSERT INTO users (id,name,email,password_hash,role,job_title,phone,photo,agent_id,customer_id) VALUES (?,?,?,?,?,?,?,?,?,?)',
    1, 'منى عبد الرحمن', 'admin@daamcloud.app', hashPassword('admin1234'), 'admin', 'مديرة الدعم', '0100 441 2277', 'tm-1.jpg', 1, null);
  run('INSERT INTO users (id,name,email,password_hash,role,job_title,phone,photo,agent_id,customer_id) VALUES (?,?,?,?,?,?,?,?,?,?)',
    2, 'كريم مصطفى', 'agent@daamcloud.app', hashPassword('agent1234'), 'agent', 'موظف دعم', '0100 552 3388', 'tm-2.jpg', 2, null);
  run('INSERT INTO users (id,name,email,password_hash,role,job_title,phone,photo,agent_id,customer_id) VALUES (?,?,?,?,?,?,?,?,?,?)',
    3, 'هدى الشريف', 'client@daamcloud.app', hashPassword('client1234'), 'client', 'عميلة', '0100 111 2233', 'cu-1.jpg', null, 1);

  console.log('seeded', one('SELECT count(*) AS n FROM tickets').n, 'tickets');
}

export { seedDatabase };

if (process.argv[1] && process.argv[1].endsWith('seed.js')) seedDatabase();
