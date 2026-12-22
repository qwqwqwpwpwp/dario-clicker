// ==UserScript==
// @name         Dario Clicker
// @namespace    https://github.com/qwqwqwpwpwp/dario-clicker
// @version      1.1.0
// @description  Repeat clicks at a custom interval. Stops when the tab is hidden.
// @description:zh-CN 定次点击首页按钮，切换标签页自动停止。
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
      .language{float:right;width:auto;padding:2px 6px;background:#403933;color:white}
      input{width:94px}
    </style>
    <form>
      <strong>Dario Clicker</strong>
      <button type="button" class="language"></button>
      <label><span></span><input inputmode="numeric" pattern="0*[1-9][0-9]*" value="10" required></label>
      <label><span></span><input inputmode="numeric" pattern="0*[1-9][0-9]*" value="1" required></label>
      <button type="submit"></button>
      <output></output>
    </form>`;
  document.body.append(panel);
  const form = root.querySelector('form');
  const [limit, interval] = root.querySelectorAll('input');
  const [language, button] = root.querySelectorAll('button');
  const [clickLabel, delayLabel] = root.querySelectorAll('span');
  const status = root.querySelector('output');
  const messages = {
    en: {
      clicks: 'Clicks', interval: 'Interval (s)', start: 'Start', stop: 'Stop',
      ready: 'Ready', done: 'Completed', stopped: 'Stopped', hidden: 'Tab hidden',
      missing: 'Button unavailable', left: 'Page changed', progress: 'Clicks'
    },
    zh: {
      clicks: '点击次数', interval: '间隔（秒）', start: '开始', stop: '停止',
      ready: '等待开始', done: '已完成', stopped: '已停止', hidden: '页面已隐藏',
      missing: '无法定位按钮', left: '页面已切换', progress: '已点击'
    }
  };
  let lang = navigator.language.startsWith('zh') ? 'zh' : 'en';
  let state = 'ready';
  let timer;
  let count = 0n;
  let goal, delay;

  function render() {
    const m = messages[lang];
    form.lang = lang;
    language.textContent = lang === 'en' ? '中文' : 'English';
    clickLabel.textContent = m.clicks;
    delayLabel.textContent = m.interval;
    const running = state === 'running';
    limit.disabled = interval.disabled = running;
    button.textContent = running ? m.stop : m.start;
    status.value = running ? m.progress + ' ' + count + ' / ' + goal :
      m[state] + (state === 'ready' ? '' : ' · ' + m.progress + ' ' + count);
  }
  language.onclick = () => {
    lang = lang === 'en' ? 'zh' : 'en';
    render();
  };
  render();

  function stop(reason) {
    if (state !== 'running') return;
    clearTimeout(timer);
    state = reason;
    render();
  }

  // Split long waits to avoid overflowing the browser timer's signed 32-bit delay.
  function schedule(ms) {
    const chunk = ms > 2147483647n ? 2147483647n : ms;
    timer = setTimeout(() => {
      if (ms > chunk) schedule(ms - chunk);
      else tick();
    }, Number(chunk));
  }

  function tick() {
    if (document.hidden || location.pathname !== '/') return stop('left');
    const targets = [...document.querySelectorAll('button')].filter(el =>
      el.textContent.trim() === 'Fuck Dario' && el.getClientRects().length &&
      getComputedStyle(el).visibility === 'visible' &&
      !el.matches(':disabled, [aria-disabled="true"]'));
    if (targets.length !== 1) return stop('missing');
    targets[0].click();
    count++;
    if (count >= goal) return stop('done');
    render();
    schedule(delay);
  }

  form.onsubmit = event => {
    event.preventDefault();
    if (state === 'running') return stop('stopped');
    count = 0n;
    goal = BigInt(limit.value);
    delay = BigInt(interval.value) * 1000n;
    state = 'running';
    tick();
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop('hidden');
  });
  window.addEventListener('pagehide', () => stop('left'));
})();
