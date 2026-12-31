/* «پخش روی تلویزیون» home card: small and simple.
   One line, one large button. The button opens the big TV page;
   with Screen Mirroring (the two-rectangles button) it appears on
   the TV. No QR code, no long address — قسیم asked for simple. */
(function () {
  "use strict";
  function build() {
    var home = document.getElementById("home");
    if (!home || document.getElementById("tvCard")) return;
    var card = document.createElement("section");
    card.id = "tvCard";
    card.className = "home-reciter-link";
    card.style.order = "4";
    card.innerHTML =
      '<div><h3>📺 پخش روی تلویزیون</h3>' +
      '<p>تلاوت با خط بزرگ روی تلویزیون.</p>' +
      '<p style="font-size:.85em;opacity:.8">اگر تصویر نیامد، دکمهٔ دو مستطیل بالای آیپد را بزنید و تلویزیون را انتخاب کنید.</p></div>' +
      '<a href="./tv.html"><button type="button" style="font-size:1.15em;padding:16px 26px;border-radius:16px">بازکردن صفحهٔ تلویزیون</button></a>';
    home.appendChild(card);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
