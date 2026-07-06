/**
 * 数字时钟 — HH:MM:SS 格式，冒号闪烁
 */
(function() {
  'use strict';

  var clockEl = document.getElementById('clock');
  if (!clockEl) return;

  function pad(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  function update() {
    var now = new Date();
    var h = pad(now.getHours());
    var m = pad(now.getMinutes());
    var s = pad(now.getSeconds());
    clockEl.innerHTML = h + '<span class="colon">:</span>' + m + '<span class="colon">:</span>' + s;
  }

  update();
  setInterval(update, 1000);
})();
