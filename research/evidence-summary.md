# خلاصة الأدلة العلمية لتصميم MEMORA

## النطاق وطريقة تفسير المستويات
هذه مراجعة موجزة لأدبيات الذاكرة والتعلم لتوجيه تصميم أداة تعليمية؛ ليست مراجعة منهجية جديدة ولا اختبارًا للتطبيق. أوصاف «قوي/متوسط/سياقي» أدناه تقدير لقوة قاعدة الأدلة ونطاقها كما راجعتها المصادر، لا تصنيفًا سريريًا موحدًا. لا تثبت أي من هذه الدراسات فاعلية MEMORA نفسها.

| التقنية | مستوى الدليل المتاح | ما تدعمه الأدلة، وحدود تطبيقها |
|---|---|---|
| التكرار المتباعد (Spaced Repetition / Distributed Practice) | **قوي** لأثر توزيع الممارسة مقارنة بالحشد في مهام الذاكرة؛ **غير حاسم** لجدول أمثل موحد | مراجعة Cepeda وآخرين لـ317 تجربة وجدت أن العلاقة بين الفاصل وأفق الاحتفاظ مهمة؛ لا تعني منحنى نسيان عام أن التطبيق يعرف مقدار نسيان كل متعلم. SM-2 وFSRS خيارات جدولة/تنبؤ، لا برهان بحد ذاته على تحسن تعليمي. |
| الاسترجاع النشط وممارسة الاسترجاع | **قوي** في تجارب متعددة وعلى مهام محددة | استدعاء الإجابة قبل إعادة قراءتها قد يحسن الأداء المؤجل مقارنة بإعادة الدراسة في سياقات تجريبية. تُظهر Roediger & Karpicke اختلافًا بين الاختبار الفوري والمؤجل، فلا يقيس الشعور بالسهولة وحده التعلم. |
| تأثير الاختبار (Testing Effect) | **قوي** كأثر بحثي، ويعتمد على شكل الاختبار والمادة والتغذية الراجعة ووقت القياس | صنف Dunlosky وآخرون الممارسة الاختبارية عالية المنفعة الإجمالية؛ لا يعني ذلك أن كل اختبار أو ميزة تحفيز داخل التطبيق مفيدة. |
| التعلم المتداخل (Interleaved Practice) | **متوسط وسياقي** | مراجعة Dunlosky صنفته متوسط المنفعة. التجارب الصفية تقدم دعمًا لتداخل مسائل الرياضيات التي تتطلب التمييز بين طرائق الحل، لكن لا ينبغي تعميمه إلى خلط عشوائي بين مواد غير مترابطة. |
| التساؤل التفسيري (Elaborative Interrogation) | **متوسط وسياقي** | قد يساعد سؤال «لماذا؟» عند توافر معرفة سابقة ملائمة؛ صنفته مراجعة Dunlosky متوسط المنفعة. قد تنتج تفسيرات خاطئة، وتختلف النتائج بحسب عمر المتعلم والمحتوى. |
| نظرية الحمل المعرفي (Cognitive Load Theory) | **إطار نظري مدعوم بتجارب، مع حساسية عالية للمهمة والمعرفة السابقة** | تقترح النظرية تقليل البحث الذهني غير المنتج وتقديم عناصر الدعم بالقرب من المهمة. لا تبرر عبارة «البساطة دائمًا أفضل» أو مساواة تقليل النقرات بتحسن التعلم. |
| الترميز المزدوج (Dual Coding) | **دعم نظري وتطبيقي، مع عدم كفاية لاستنتاج منفعة كل صورة** | يمكن أن تدعم التمثيلات اللفظية والبصرية المتكاملة فهمًا أو تذكرًا في ظروف مناسبة. الصورة الزخرفية وحدها لا تحقق ذلك، والمرجع هنا مراجعة نظرية لا تجربة لواجهة MEMORA. |
| ما وراء المعرفة (Metacognition) | **مجال راسخ مفاهيميًا؛ أثر تدخلات الواجهة يتطلب قياسًا مستقلًا** | معايرة تقدير الثقة مع تغذية راجعة قد تساعد تخطيط الدراسة؛ التقدير الذاتي وحده لا يثبت الإتقان. الشريط التقدمي ليس بحد ذاته أداة تعلم مثبتة. |
| النوم وترسيخ الذاكرة | **قاعدة علمية واسعة ومراجعات لآليات الذاكرة؛ ليس دليلًا على ميزة داخل التطبيق** | يراجع Rasch & Born دور النوم في الاحتفاظ وإعادة تنشيط تمثيلات الذاكرة. لا يثبت ذلك توقيتًا مثاليًا موحدًا للدراسة أو تحسنًا يمكن أن يضمنه تطبيق. |
| إيبنغهاوس ومنحنى النسيان | **تاريخي ومفيد كوصف؛ قابلية التعميم محدودة دون شروط الدراسة** | إعادة Murre & Dros عام 2015 تعلقت بمشارك واحد ومقاطع اصطناعية ومقياس «التوفير»؛ لا يصلح رسم عام كنموذج دقيق لذاكرة كل طالب أو مادة. |

## قرارات المنتج المتوافقة مع حدود الأدلة

- تطلب واجهة المراجعة محاولة تذكر قبل كشف الحل، وتوفر فواصل قابلة للتفسير في مجدول محلي بسيط. النسخة الحالية **لا تدّعي أنها FSRS** ولا تعرض فاعلية مثبتة.
- تُسجل الإجابات والجلسات بوصفها نشاطًا مرصودًا؛ تبقى نسبة الإجابة الصحيحة وصفًا لمحاولات معلومة، ولا تُعرض كدليل على احتفاظ طويل المدى.
- يُقدّم الاستجواب التفسيري كخيار قابل للاختبار لا كقاعدة لكل سؤال؛ ولا يدرج تلقائيًا تفسير مولد كحقيقة موثوقة.
- تُعرض ألعاب الذاكرة كتدريبات لمهارات محددة داخل التمرين، بلا ادعاء زيادة الذكاء العام أو انتقال الأثر إلى الحياة اليومية.
- يساعد المساعد المحلي على إنشاء **مسودات** قواعدية فقط؛ لا توجد API ذكاء اصطناعي متصلة، ويجب أن يراجع الطالب كل بطاقة قبل استخدامها.

## المصادر الأكاديمية وروابطها

1. Roediger, H. L., & Karpicke, J. D. (2006). *Test-Enhanced Learning: Taking Memory Tests Improves Long-Term Retention*. Psychological Science, 17(3), 249–255. [DOI](https://doi.org/10.1111/j.1467-9280.2006.01693.x).
2. Karpicke, J. D., & Roediger, H. L. (2008). *The Critical Importance of Retrieval for Learning*. Science, 319(5865), 966–968. [DOI](https://doi.org/10.1126/science.1152408).
3. Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J., & Willingham, D. T. (2013). *Improving Students’ Learning With Effective Learning Techniques*. Psychological Science in the Public Interest, 14(1), 4–58. [DOI](https://doi.org/10.1177/1529100612453266); [PubMed](https://pubmed.ncbi.nlm.nih.gov/26173288/).
4. Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). *Distributed Practice in Verbal Recall Tasks: A Review and Quantitative Synthesis*. Psychological Bulletin, 132(3), 354–380. [DOI](https://doi.org/10.1037/0033-2909.132.3.354); [PubMed](https://pubmed.ncbi.nlm.nih.gov/16719566/).
5. Murre, J. M. J., & Dros, J. (2015). *Replication and Analysis of Ebbinghaus’ Forgetting Curve*. PLOS ONE, 10(7), e0120644. [DOI](https://doi.org/10.1371/journal.pone.0120644); [Full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC4492928/).
6. Rohrer, D., Dedrick, R. F., & Stershic, S. (2015). *Interleaved Practice Improves Mathematics Learning*. Journal of Educational Psychology. [DOI](https://doi.org/10.1037/edu0000001).
7. Rohrer, D. et al. (2020). *A Randomized Controlled Trial of Interleaved Mathematics Practice*. Journal of Educational Psychology. [DOI](https://doi.org/10.1037/edu0000367).
8. Pressley, M., McDaniel, M. A., Turnure, J. E., Wood, E., & Ahmad, M. (1987). *Generation and Precision of Elaboration: Effects on Intentional and Incidental Learning*. Journal of Experimental Psychology: Learning, Memory, and Cognition. [DOI](https://doi.org/10.1207/s15326985ep2701_7).
9. Sweller, J. (1988). *Cognitive Load During Problem Solving: Effects on Learning*. Cognitive Science, 12(2), 257–285. [DOI](https://doi.org/10.1207/s15516709cog1202_4).
10. Clark, J. M., & Paivio, A. (1991). *Dual Coding Theory and Education*. Educational Psychology Review, 3, 149–210. [DOI](https://doi.org/10.1007/BF01320076).
11. Flavell, J. H. (1979). *Metacognition and Cognitive Monitoring: A New Area of Cognitive-Developmental Inquiry*. American Psychologist, 34(10), 906–911. [DOI](https://doi.org/10.1037/0003-066X.34.10.906).
12. Rasch, B., & Born, J. (2013). *About Sleep’s Role in Memory*. Physiological Reviews, 93(2), 681–766. [DOI](https://doi.org/10.1152/physrev.00032.2012); [PubMed Central](https://pmc.ncbi.nlm.nih.gov/articles/PMC3768102/).
13. Wozniak, P. (1990). SM-2 algorithm description. [SuperMemo — Algorithm SM-2](https://super-memory.com/english/ol/sm2.htm).
14. Anki Manual. FSRS scheduler documentation and model fit limitations. [FSRS tutorial](https://github.com/open-spaced-repetition/fsrs4anki/blob/main/docs/tutorial.md); [algorithm FAQ](https://docs.ankiweb.net/faqs/what-spaced-repetition-algorithm).

## ملاحظات فجوات
لم يُتحقق من النص الكامل لدراسة Karpicke & Roediger (2008) في هذه الجولة؛ اعتمدت الإشارة إلى نتيجتها على الملخص المفهرس وتركنا دون أرقام لحجم الأثر. ولم تُجر مراجعة مستقلة حديثة للمقارنة بين FSRS وSM-2 في اختبارات تعلم مؤجلة؛ استُخدمت وثائقهما فقط لوصف الخوارزميات وحدود مقاييس التنبؤ. لذلك لا يوصى بتسويق مجدول MEMORA بوصفه الأفضل أو المثبت.