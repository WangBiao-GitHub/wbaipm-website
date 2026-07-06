/**
 * 主题管理器 — 根据时间自动切换日/夜主题
 */
(function() {
  'use strict';

  var body = document.body;

  // 文案配置
  var content = {
    night: {
      subtitle: 'WELCOME TO MY SITE',
      bio: '探索 · 记录 · 创造'
    },
    day: {
      subtitle: '欢迎来到我的小站',
      bio: '轻松 · 分享 · 生活'
    }
  };

  /**
   * 根据当前小时判断主题
   * night: 18:00 - 06:00
   * day:   06:00 - 18:00
   */
  function getThemeByHour(hour) {
    return (hour >= 18 || hour < 6) ? 'night' : 'day';
  }

  /**
   * 应用主题
   */
  function applyTheme(theme) {
    body.dataset.theme = theme;
    var c = content[theme];
    var subtitle = document.getElementById('subtitle');
    var bio = document.getElementById('bio');
    if (subtitle) subtitle.textContent = c.subtitle;
    if (bio) bio.textContent = c.bio;
  }

  /**
   * 检查并切换主题
   */
  function checkTheme() {
    var now = new Date();
    var theme = getThemeByHour(now.getHours());
    applyTheme(theme);
  }

  // 立即执行
  checkTheme();

  // 每 30 秒检查一次
  setInterval(checkTheme, 30000);

  // 导出供其他模块使用
  window.getCurrentTheme = function() {
    return body.dataset.theme || 'night';
  };
})();
