# مصادر وحقوق الأصول — مطعمي / كشري

## three.js r160
- المصدر: https://github.com/mrdoob/three.js (نسخة r160، الملف `three.module.min.js` + `examples/jsm/loaders/GLTFLoader.js` + `examples/jsm/utils/BufferGeometryUtils.js` + `examples/jsm/utils/SkeletonUtils.js`، من jsDelivr: https://cdn.jsdelivr.net/npm/three@0.160.0/)
- الرخصة: MIT © three.js authors

## موديل الشخصية `models/Xbot.glb`
- المصدر: https://github.com/mrdoob/three.js/blob/r160/examples/models/gltf/Xbot.glb
- بيستخدم هنا كموديل مؤقت للشخصيات (الشيف، الويتر، الكاشير، الزباين) مع أنيميشنز idle/walk المدمجة في الملف.
- حالة الرخصة: الملف جزء من أصول أمثلة three.js؛ مستودع three.js نفسه MIT، لكن أصول الأمثلة مش كلها موثّقة برخصة منفصلة. فبيتعامل معاه هنا كأصل مؤقت (placeholder) للعرض التقني، ولازم يتبدّل بموديل مرخّص صريح (CC0) قبل أي نشر تجاري.

## لسه مطلوب
- حزمة موديلات مطعم/أثاث بترخيص CC0 واضح (Kenney / Quaternius / Poly Pizza) عشان تتبدّل الأدوات والأثاث المبني بالبرمجة (primitives) في `scene3d.js`.
- ملاحظة: محاولة تنزيل حزم Kenney من بيئة العمل رجعت 403، وPoly Pizza API محتاج مفتاح (401).

## صوت
- الأصوات مولّدة برمجياً في المتصفح (WebAudio) — مفيش ملفات صوت خارجية.
