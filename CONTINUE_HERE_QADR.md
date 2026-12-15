> ????? ?????????: ?????? ???? ???? ?????? ?????? ??? 15 ?????? 2026.
> ?????? ?????? ?? [QADR_CHAT_CHECKPOINT](docs/QADR_CHAT_CHECKPOINT.md).
> ??? ??? ??? HTTP ?????? ??? hook ??? ?????? ????????? ???????? ???11?
> ????? ????? ????? ??????? ???????? ????????. ???????? ????? ?????? ?????? ????.

# ملف الاستئناف والتسليم — QADR Chat + Gemini

تاريخ التسليم: 15 ديسمبر 2026. توقفت هذه الجولة بناءً على طلب المستخدم لتسليم العمل إلى أداة أخرى. هذا الملف يصف الحالة الفعلية؛ لا تعتبر المشروع مكتملًا أو جاهزًا للإنتاج.

## اقرأ هذا أولًا

- مجلد المشروع: `C:\Users\nasr0\Desktop\project\امانة\satr-c4`.
- الطلب الأصلي الكامل: `C:\Users\nasr0\.codex\attachments\f148096a-d396-49cf-a14b-10133b2592b8\Pasted text.txt`.
- يوجد عمل سابق كبير غير committed، وملفات كثيرة untracked، منذ بداية هذه الجولة. **لا تنفذ reset / clean / checkout أو تعيد كتابة المشروع.** فرق Git العام يخلط العمل القديم والجديد.
- لم أعمل commit أو push أو deploy. الملفات الجديدة والتغييرات محفوظة على القرص.
- لم أعدل نموذج Member A أو بياناته أو تدريبه. فحص baseline بعد العمل أكد أن الملفات المحمية لم تتغير.
- المفتاح موجود في `.env`، ولم أطبعه أو أضعه في الواجهة. لا تطبعه أثناء التشخيص ولا تنسخه إلى التقرير أو الأرشيف.
- الملف القديم `HANDOFF.md` و`docs/RESUME_CHECKPOINT.md` يصفان مرحلة أقدم قبل Gemini. هذا الملف هو نقطة الاستئناف الأحدث لهذه الجولة.

## ما أُنجز

1. فحص Git، بنية المشروع، محرك الحماية، gateway الحالي، parsers، وcheckpoint السابق. المحافظة على العمل الموجود.
2. إضافة gateway محلي مستقل مبني على Node الموجود بالمشروع، مع adapter Python يستعمل **Google Gen AI SDK الرسمي**. لا FastAPI ولا migration ولا SDK خارجي غير رسمي.
3. قراءة `.env` بالخادم فقط. اكتشاف النماذج عبر API. الافتراضي الآن `gemini-3.8-flash`، قابل للتغيير بـ `GEMINI_MODEL`. إذا لم يكن متاحًا، يغلق الإرسال؛ لا fallback صامت.
4. Chat يعمل عبر نفس origin على `127.0.0.1`: سؤال، مرفق PDF/DOCX/TXT باستخدام `readLocalDocument` الموجود، معاينة أصلية وتصحيح/حجب نص محدد، مراجعة الطلب المحمي الكامل، موافقة صريحة، جواب Gemini، نسخ وتصدير جواب محمي، إعادة المحاولة، إلغاء ومحادثة جديدة.
5. حماية السؤال والمستند محليًا باستعمال `SatrProtection` و`SatrRisk` الموجودين. المسار الحالي **synthetic-only rules-based demo**؛ يمرر predictions فارغة عمدًا، ولا يدّعي جاهزية نموذج Member A.
6. موافقة داخل trusted local server: payload محفوظ بالخادم، SHA-256 يربط payload/model/recipient/policy/revision، صلاحية خمس دقائق، استعمال واحد فقط. `/api/send` لا يستقبل prompt حرًا ولا يقبل تعديل payload. التعديل والإلغاء يلغيان الموافقة.
7. history محمي داخل ذاكرة الخادم، أسماء مستعارة ثابتة داخل الجلسة، mapping منفصل لا يصل إلى Gemini، حد 8 إرساليات وحد 24 ألف حرف للسياق، وحد 512 mapping. reset يمسحها ويهمل الردود المتأخرة.
8. Response Guard محلي: يعيد الحماية، يحذر من entities جديدة وplaceholders غير معروفة وأرقام تحتاج تحققًا. لا تُضاف الأجوبة ذات التحذيرات تلقائيًا إلى history. الاستعادة صريحة ومحلية، والنسخ والتصدير والتاريخ يستخدمون النسخة المحمية فقط.
9. وضع مالي اختياري بمدخلات DZD شهرية مؤكدة، يعيد استخدام `SatrNexus.compute` و`integrity` لإرسال أربع نسب مشتقة فقط. لا يستنتج المدخلات من مستند. نافذة Nexus القديمة محفوظة ويمكن فتحها من Chat.
10. التنقل الأساسي أصبح Chat / Documents / Privacy Center / Lab / Settings. Chat مدخل البداية. التكاملات القديمة لم تُحذف. AR/FR/EN وRTL موجودة، والتصميم يعتمد ألوان QADR.
11. إعادة بناء التطبيق وZIP offline عبر `py build.py` بعد إضافة Chat والتغييرات الأخيرة. النسخة static تبقى `connect-src 'none'`؛ الخادم المحلي فقط يعدل CSP إلى `'self'` لخدمة API المحلية.

## الملفات التي أضفتها في هذه الجولة

| الملف | الغرض |
|---|---|
| `gateway/chat-core.cjs` | حماية، mapping، تاريخ، binding للموافقة، ردود، حساب مالي |
| `gateway/chat-server.cjs` | loopback HTTP، جلسات cookies، origin/auth، حدود، مسارات API، SDK subprocess |
| `gateway/gemini.py` | adapter رسمي Python؛ stdin JSON، أخطاء مقننة دون raw diagnostics |
| `gateway/requirements.txt` | `google-genai==3.9.0` |
| `src/chat.js` | واجهة المحادثة والتنقل والترجمة واستعمال parsers الموجودة |
| `tools/chat.py` | launcher يدعم Node أو Node الموجود داخل VS Code على Windows |
| `tools/chat_test.cjs` | اختبارات core وHTTP بـ mocked provider |
| `tools/chat_smoke.cjs` | اختبار Gemini حقيقي اصطناعي فقط |
| `tools/chat_browser.cjs` | اختبارات Chrome headless للمحادثة والمرفقات واللغات |
| `tools/chat_regression.py` | تشغيل suites موجودة وجديدة وتسجيل تقرير مستقل |
| `CONTINUE_HERE_QADR.md` | هذا التسليم |

تغييرات مصدر موجودة تخص هذه الجولة تحديدًا: أضفت `chat.js` إلى قائمة scripts في `build.py`، وأضفت إعداد النموذج والمنفذ إلى `.env.example`. لم أعدّل `.env`. ملفات `public/index.html`, `public/Satr.html`, `public/Satr-C4.zip`, `public/download.html`, `vercel.json` و`verify.js` يعيد build توليدها؛ قد توجد مخرجات أخرى أعيدت كتابتها دون تغيير محتواها.

## التشغيل

من مجلد `satr-c4`:

```powershell
py -m pip install -r gateway/requirements.txt
py build.py
py tools/chat.py
```

افتح `http://127.0.0.1:8790`؛ لا تستبدله بـ localhost، فالـ Host validation مقصود. `QADR_PORT` يغير المنفذ. `GEMINI_MODEL` يغير النموذج بعد التأكد من ظهوره في قائمة API.

في هذه الآلة `node` و`npm` غير موجودين في PATH. launcher يستخدم `Code.exe` تحت `%LOCALAPPDATA%\Programs\Microsoft VS Code` مع `ELECTRON_RUN_AS_NODE=1` (Node v24.22.3). يمكن ضبط `SATR_NODE` إلى Node مستقل. `QADR_PYTHON` يُضبط إلى Python الذي شغّل launcher.

تم تثبيت google-genai 3.9.0 وتبعياته في Python المستخدم بالفعل. launcher يقرأ stdout عبر PIPE لأن Code.exe لا يُظهره بصورة موثوقة عند الوراثة المباشرة على Windows.

أُطلقت جلسة خادم مبكرة أثناء التطوير، لكن آخر استعلام TCP لم يُظهر listener على 8790. ابدأ تشغيلًا جديدًا، ولا تفترض أن الخادم القديم محدث. إذا كان المنفذ مشغولًا، افحص العملية قبل إيقافها؛ لا تغلق عمليات VS Code الأخرى.

## النتائج المثبتة فعلًا

### اختبار Gemini الحقيقي

- **نجح** `py tools/chat.py smoke` مع `GEMINI_MODEL=gemini-3.8-flash`.
- الرد غير فارغ ومحمي، والمدخل اصطناعي فقط: `smoke.person@example.test`.
- تم فحص payload الممرر إلى SDK للتأكد من عدم احتوائه على البريد الأصلي أو قيمة API key.
- الدليل: `test-results/chat-smoke.json`، يتضمن model وpayload المحمي والرد والتحذيرات، دون المفتاح أو mapping.
- تنبيه دقة: هذا capture عند **حد SDK**، وليس اعتراضًا لجسم HTTP الفعلي بعد serialization. اختبار actual wire body كان الخطوة التالية المخططة ولم يُنفذ بعد.
- المحاولة الأولى اختارت `gemini-2.5-flash` من قائمة API ثم فشلت في generation بـ `MODEL_UNAVAILABLE`. تم اختيار 3.8 صراحة واختباره بنجاح ثم تثبيته كافتراضي. لا توجد آلية fallback صامت أثناء الإرسال.

### الاختبارات المحلية

`py tools/chat.py test`: **12 مجموعة اختبارات نجحت**:

- EN/AR/mixed، حماية القيم في السؤال وhistory.
- ثبات placeholders للتكرار وعبْر الأدوار.
- رفض payload معدّل واستهلاك الموافقة.
- إلغاء الموافقة بالتعديل وانتهاء الوقت.
- غياب synthetic confirmation وفشل detector يمنعان الإرسال.
- فشل provider يتطلب مراجعة جديدة.
- restoration محلية وreset يعزل mapping/history.
- حجب كيانات جديدة وتحذير unknown placeholders.
- الحساب المحلي المؤكد وFinancial Integrity Guard.
- حفظ المبالغ والمدد في المسار العام.
- reset أثناء طلب provider يهمل النتيجة المتأخرة.
- HTTP session authentication، origin restrictions، replay denial، منع الوصول إلى `.env`.

`py tools/chat.py browser`: **نجح**، بما يشمل:

- مراجعة/موافقة فعلية، تعديل يلغيها، رد محمي، استعادة محلية لا تتسرب للدور التالي.
- DOCX auxiliary-part email وPDF synthetic email يُحمَيان بعد parsing محلي.
- العربية والفرنسية والإنجليزية، RTL/LTR، عرض هاتف 390px دون overflow.
- Documents القديم وexport gate ما زالا يعملان.
- لقطة: `test-results/chat-workspace.png`.

`py tools/chat_regression.py`: **كل الـ11 suite نجحت، exit 0**:

```text
verify.js
tools/advanced_test.cjs
tools/protection_test.cjs
tools/policy_test.cjs
tools/contracts_test.cjs
tools/completion_test.cjs
guard/consent_test.cjs
gateway/test.cjs
tools/final_security.cjs
tools/chat_test.cjs
tools/chat_browser.cjs
```

الدليل الكامل: `test-results/chat-regression.json`، يتضمن outputs والـexit codes وفحص Member A baseline. التقرير أثبت `member_a_files_unchanged: true`.

`test-results/` ignored في Git عمدًا لكنه موجود محليًا. لا تحذفه قبل نقل أدلة الاختبار. بعض suites القديمة تكتب تقارير Member B في `evaluation/`؛ لا تخلط ذلك مع نتائج نموذج Member A.

## ما لم يكتمل / المخاطر المعروفة

- تحديث README النهائي، architecture diagram، demo guide النهائي، release checkpoint العام: **لم تُنجز**؛ هذا الملف يحفظ كل ما يلزم الآن.
- actual outgoing HTTP wire-body inspection بعد serialization: **غير منفذ**. لا تدّعِ أن capture الحالي packet/wire capture.
- full regression runner القديم `tools/verify_final.py` بكل browser suites: **لم يُشغّل**. شُغّلت القائمة أعلاه فقط. بعض suites القديمة تفترض Documents صفحة البداية أو تضغط `#nxTab` المخفي الآن؛ ينبغي تحديث مسار التنقل المتوقع قبل تشغيلها، لا تعطيل assertions الأمنية.
- فحص أرشيف نهائي شامل لغياب `.env` وAPI key وكل synthetic canaries في كل zip/build/log: **لم يُشغّل بعد**. `build.py` يستعمل allowlist ولا يضيف `.env`، لكن لا تستبدل ذلك بفحص فعلي. شغّل `tools/package_check.py` وأضف exact-key scan آمن لا يطبع القيمة.
- ZIP offline أُعيد بناؤه، لكنه يحتوي واجهة static؛ تشغيل Gemini يحتاج source/backend وSDK. **لم تُبنَ حزمة توزيع كاملة جديدة تشمل gateway وlauncher/dependency instructions**. لا تضف `.env` إليها.
- لا OCR، ولا رفع ملفات إلى Gemini Files API، ولا أدوات/grounding. `tools: []` و`store: false` في إعداد generation. هذا لا يثبت غياب retention على مستوى خدمة Google وسياساتها.
- synthetic-only هو **تأكيد من المستخدم** وليس classifier يثبت أن البيانات اصطناعية. لا تستخدم النظام الحالي لبيانات حقيقية.
- الكشف rules-only ومحدود؛ لم يتم وصل نموذج Member A النهائي في Chat أو اعتماد جاهزيته. لا تغيّر هذا الوضع إلى حماية مكتملة دون contract/readiness verification.
- reuse جزئي للابتكارات: Algerian rules، residual risk، حساب Nexus وintegrity مستخدمة؛ الترجمة الكاملة لـAdaptive Privacy / utility optimizer / Progressive Disclosure / Mosaic Shield / Red Team / Bench إلى Chat **غير مكتملة**. الموجود القديم محفوظ. حد 8 أدوار/24k ليس Mosaic Shield شاملًا؛ الرسالة في review توضح ذلك.
- المالية في Chat تدعم الآن أربعة ratios من DZD/monthly confirmed inputs فقط. وضع النسب يحذف السؤال ونص المستند من الدور الجديد، لكن history السابق المحمي يبقى في payload ويظهر في review. يلزم تقييم هل يجب بدء سياق مستقل للوضع المالي.
- Response Guard يعطي تحذيرات للأرقام، والتحقق من narrative financial calculations بسيط جدًا. لا يدّعي تحققًا حسابيًا عامًا من جواب LLM.
- mapping في Chat جديد ومعزول بالذاكرة مع tokens ثابتة، ولا يستعمل `SatrRestoration.create` القديم مباشرة. الموجود القديم يبقى سليمًا. راجع هذا مقابل مطلب reuse إذا لزم.
- التصحيح في Chat تعديل النص/حجب التحديد. واجهة correction المتقدمة وتصنيف spans القديمة ما زالت في Documents، ولم تُنقل بالكامل إلى Chat.
- session cookie HttpOnly + SameSite=Strict، Origin/Host وcustom header، rate/size/time limits. bootstrap جلسة لكل عميل loopback مسموح؛ ليس enterprise login أو عزلًا عن برامج خبيثة تعمل على الجهاز نفسه.
- الكشف حاليًا synchronous داخل خادم Chat بحد 12000 حرف، وليس worker له processing deadline مستقل كما في gateway القديم. يلزم مراجعة تعقيد regex/DoS قبل استخدام أوسع.
- راجع race أثناء طلب attachment ثم الضغط على Protect، أو prepare/cancel المتزامنين. الاختبارات غطت التعديل/reset لكن ليس كل احتمالات التزامن.
- اتصالات cancel تذهب للخادم المحلي؛ إلغاء الطلب بعد إرساله لا يسحب البيانات من المزوّد ولا يضمن إلغاء الفاتورة.
- brand/title في Chat محدث؛ بعض النصوص والصفحات القديمة ما زالت تصف المرحلة السابقة. Settings تعرض status في memory؛ تغيير الموديل من env وليس UI form.
- لا ادعاء compliance، perfect detection أو production readiness.

## خطوات الاستئناف المقترحة — لا تعِد ما نجح

1. اقرأ هذا الملف والطلب الأصلي، ثم `git status` دون reset. راجع الملفات الجديدة المذكورة.
2. راجع حماية الجلسة/الموافقة والـrace conditions، وحدود engine، والفجوات أعلاه. صحح الضروري فقط.
3. أكمل اختبار actual SDK HTTP body باستعمال hook محلي **في smoke synthetic-only**، لا تسجّل headers/API key، ولا تنشئ logging دائم للطلبات.
4. إذا اختبرت Gemini، استعمل `py tools/chat.py smoke`؛ النموذج الافتراضي الآن هو الذي نجح. لا حاجة لتكرار طلبات مدفوعة بلا سبب.
5. أكمل فحص packaging/secrets، ثم README وdemo وdiagram والتقرير النهائي، وحزمة تشغيل محلية source-only أو محددة allowlist دون الأسرار.
6. أعد build ثم اختبارات مناسبة للتغييرات الجديدة. تقارير هذه الجولة في `test-results/` جاهزة للمقارنة.
7. لا push أو deploy دون إذن صريح.

## سيناريو عرض متاح الآن

شغّل الخادم → افتح Chat → Load synthetic example → أكد synthetic-only → Protect & review → راجع الـJSON كاملًا والأسماء المستعارة → Approve exact payload → جواب Gemini → Explicitly restore locally → دور تالٍ ومراجعة تثبت أن history محمي → New conversation يمسح mapping.

لتجربة الملفات: ارفع PDF نصيًا أو DOCX أو TXT اصطناعيًا؛ يظهر النص الأصلي محليًا ويمكن تعديله/حجبه قبل الموافقة. للتجربة المالية: افتح Compute Don’t Disclose، فعّل ratios-only، أدخل income=120000 / debt=30000 / expenses=40000 / proposed=10000، أكّد القيم، ثم راجع النسب فقط (debt_ratio_pct=25.00).

## مراجع SDK الرسمية التي روجعت

- https://ai.google.dev/gemini-api/docs/text-generation
- https://ai.google.dev/api/models
- https://googleapis.github.io/js-genai/release_docs/interfaces/types.GenerateContentConfig.html

راجع Python SDK الفعلي المثبت `google-genai==3.9.0` عند تعديل adapter؛ التنفيذ الحالي يستخدم generate_content المدعوم بدل تخزين conversation/interactions عند المزوّد.
