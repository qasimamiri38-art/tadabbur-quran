/* «پخش روی تلویزیون» home card: two honest routes.
   1) Open tv.html in the TV's own browser (big page, remote friendly,
      recitation plays on the TV itself).
   2) AirPlay from iPad/iPhone for TVs that support it.
   No Google Cast promise: no registered Cast receiver exists. */
(function () {
  "use strict";
  function build() {
    var home = document.getElementById("home");
    if (!home || document.getElementById("tvCard")) return;
    var tvUrl = location.origin + location.pathname.replace(/[^/]*$/, "") + "tv.html";
    var card = document.createElement("section");
    card.id = "tvCard";
    card.className = "home-reciter-link";
    card.style.order = "4";
    card.innerHTML =
      '<div><h3>📺 پخش روی تلویزیون</h3>' +
      '<p>راه اول: در مرورگر تلویزیون این نشانی را باز کنید؛ صفحهٔ بزرگ تلاوت با ریموت کار می‌کند و صدا از خود تلویزیون می‌آید:<br><strong dir="ltr">' + tvUrl + "</strong></p>" +
      '<p>راه دوم: در آیپد، تلاوت را پخش کنید، بعد از بالای صفحهٔ آیپد AirPlay را بزنید و تلویزیون خود را انتخاب کنید. آیپد و تلویزیون باید در یک وای‌فای باشند.</p>' +
      '<p><img alt="کد QR صفحهٔ تلویزیون" width="160" height="160" src="https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=' + encodeURIComponent(tvUrl) + '"></p></div>' +
      '<a href="./tv.html" target="_blank" rel="noopener"><button type="button">بازکردن صفحهٔ تلویزیون</button></a>';
    home.appendChild(card);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
