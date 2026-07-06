(function() {
  'use strict';

  var timeElm = document.getElementById('time');
  if (!timeElm) return;

  var doc = document.documentElement;
  var clientWidth = doc.clientWidth;
  var clientHeight = doc.clientHeight;

  function pad(val) {
    return val < 10 ? '0' + val : val;
  }

  // 每秒更新时间
  var time$ = Rx.Observable.interval(1000).map(function () {
    var time = new Date();
    return {
      hours: time.getHours(),
      minutes: time.getMinutes(),
      seconds: time.getSeconds()
    };
  }).subscribe(function (t) {
    timeElm.setAttribute('data-hours', pad(t.hours));
    timeElm.setAttribute('data-minutes', pad(t.minutes));
    timeElm.setAttribute('data-seconds', pad(t.seconds));
  });

  // 鼠标追踪 → 3D 旋转
  function updateSize() {
    clientWidth = doc.clientWidth;
    clientHeight = doc.clientHeight;
  }

  var mouse$ = Rx.Observable.fromEvent(document, 'mousemove').map(function (e) {
    return {
      x: (clientWidth / 2 - e.clientX) / clientWidth,
      y: (clientHeight / 2 - e.clientY) / clientHeight
    };
  });

  RxCSS({
    mouse: RxCSS.animationFrame.withLatestFrom(mouse$, function (_, m) {
      return m;
    }).scan(RxCSS.lerp(0.2))
  }, timeElm);

  // resize 响应
  window.addEventListener('resize', updateSize);
})();
