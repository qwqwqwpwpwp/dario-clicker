// ==UserScript==
// @name         Dario Clicker
// @namespace    https://github.com/qwqwqwpwpwp/dario-clicker
// @version      1.0.0
// @description  定次点击首页按钮，切换标签页自动停止。
// @match        https://fuckdarioamodei.com/*
// @run-at       document-idle
// @noframes
// @grant        none
// @license      MIT
// ==/UserScript==

(() => {
  'use strict';
  if (location.pathname !== '/' || document.getElementById('dario-clicker')) return;
  const panel = document.createElement('div');
  panel.id = 'dario-clicker';
  panel.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:2147483647';
  const root = panel.attachShadow({mode: 'open'});
  root.innerHTML = `
    <style>
      form{font:14px system-ui;color:#faf6ef;background:#211e1c;border:1px solid #65574f;
        padding:14px;border-radius:14px;box-shadow:0 6px 24px #0005}
      label{display:flex;justify-content:space-between;align-items:center;margin:8px 0}
      input,button{font:inherit;border:0;border-radius:6px;padding:6px}
      input{width:68px;margin-left:18px;background:#403933;color:white}
      button{background:#ffac86;color:#231613;font-weight:bold;cursor:pointer;width:100%}
      output{display:block;font-size:12px;margin-top:8px;color:#eed0bc}
    </style>
    <form>
      <strong>Dario Clicker</strong>
      <label>点击次数<input type="number" min="1" max="100" value="10" required></label>
      <label>间隔（秒）<input type="number" min="1" max="60" value="1" required></label>
      <button>开始</button>
      <output>等待开始</output>
    </form>`;
  document.body.append(panel);
  const form = root.querySelector('form');
  const [limit, interval] = root.querySelectorAll('input');
  const button = root.querySelector('button');
  const status = root.querySelector('output');
  let timer = null;
  let count = 0;

  function stop(reason) {
    if (timer === null) return;
    clearInterval(timer);
    timer = null;
    limit.disabled = interval.disabled = false;
    button.textContent = '开始';
    status.value = reason + ' · 已点击 ' + count + ' 次';
  }

  function tick() {
    if (document.hidden || location.pathname !== '/') return stop('页面已切换');
    const targets = [...document.querySelectorAll('button')].filter(el =>
      el.textContent.trim() === 'Fuck Dario' && el.getClientRects().length &&
      getComputedStyle(el).visibility === 'visible' &&
      !el.matches(':disabled, [aria-disabled="true"]'));
    if (targets.length !== 1) return stop('无法定位按钮');
    targets[0].click();
    count++;
    status.value = '已点击 ' + count + ' / ' + limit.value;
    if (count >= limit.valueAsNumber) stop('已完成');
  }

  form.onsubmit = event => {
    event.preventDefault();
    if (timer !== null) return stop('已停止');
    count = 0;
    limit.disabled = interval.disabled = true;
    button.textContent = '停止';
    timer = setInterval(tick, interval.valueAsNumber * 1000);
    tick();
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop('页面已隐藏');
  });
  window.addEventListener('pagehide', () => stop('已离开'));
})();
