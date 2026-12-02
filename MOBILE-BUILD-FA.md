# آماده‌سازی نسخهٔ موبایل تدبّر القرآن

این شاخه فقط برای آماده‌سازی نسخهٔ موبایل است؛ سایت زنده در شاخهٔ main تغییر نمی‌کند.

## ساختار

- برنامهٔ اصلی وب در ریشهٔ مخزن باقی می‌ماند.
- `scripts/prepare-mobile.mjs` فایل‌های وب موردنیاز را در پوشهٔ موقت `www/` جمع می‌کند.
- `capacitor.config.json` تنظیمات برنامهٔ Capacitor را نگه می‌دارد.
- `package.json` فرمان‌های نصب و همگام‌سازی iOS و Android را تعریف می‌کند.

## مراحل بعدی روی کمپیوتر

نیازمندی‌ها: Node.js و npm؛ برای ساخت iOS، کامپیوتر Mac با Xcode؛ برای Android، Android Studio و Android SDK.

```bash
npm install
npm run mobile:prepare
npx cap add ios
npx cap add android
npx cap sync
```

برای بازکردن پروژه‌ها:

```bash
npm run cap:open:ios
npm run cap:open:android
```

هر بار که فایل‌های وب تغییر کردند، اجرا کنید:

```bash
npm run cap:sync
```

## نکات مهم

- این تغییرات هنوز فایل نصب نهایی iOS یا Android تولید نمی‌کنند.
- برای iOS به Mac و Xcode نیاز است؛ برای امضای انتشار و ارسال به App Store حساب توسعه‌دهندهٔ Apple لازم است.
- برای Android به Android Studio/SDK و امضای release نیاز است؛ انتشار در Google Play نیازمند حساب Play Console است.
- شناسهٔ برنامه فعلاً `org.tadabburquran.app` است؛ پیش از انتشار باید نهایی و ثابت بماند.
- نسخهٔ وب فعلی و فایل‌های آن حذف یا جابه‌جا نمی‌شوند. پوشهٔ `www/` فقط هنگام آماده‌سازی موبایل ساخته می‌شود.
- اعلان اذان در پس‌زمینه/وقتی برنامه بسته است هنوز به سرویس زمان‌بندی و Push سمت سرور نیاز دارد؛ این بسته به‌تنهایی آن قابلیت را فعال نمی‌کند.
