/* AMC Shark Tank click-to-play facade. No YouTube request until the visitor presses play. */
(function () {
  function activate(frame) {
    if (frame.querySelector("iframe")) return;
    var id = frame.getAttribute("data-video-id");
    var title = frame.getAttribute("data-video-title") || "Video";
    var iframe = document.createElement("iframe");
    iframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?autoplay=1&rel=0&playsinline=1";
    iframe.title = title;
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.allowFullscreen = true;
    frame.innerHTML = "";
    frame.appendChild(iframe);
    iframe.focus();
  }
  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest(".stk-play");
    if (btn) activate(btn.closest("[data-stk]"));
  });
})();
