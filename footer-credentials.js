// Shared Children Home credential row. Keep the public pages' existing footer links.
(() => {
  const bottom = document.querySelector('footer .foot-bot');
  if (!bottom || document.querySelector('.ch-credentials')) return;
  const items = [
    {
      en: ['5-Star Rating', 'Johor State · 2023'],
      zh: ['五星评级', '柔佛州 · 2023'],
      image: 'assets/img/cert-5-star.jpg',
      icon: '<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" aria-hidden="true"><path transform="translate(12 26) scale(0.81)" fill="currentColor" stroke="none" d="M0-8 2.5-2.6 8-2 4 2 5 8 0 5-5 8-4 2-8-2-2.5-2.6Z"/><path transform="translate(26 21) scale(0.81)" fill="currentColor" stroke="none" d="M0-8 2.5-2.6 8-2 4 2 5 8 0 5-5 8-4 2-8-2-2.5-2.6Z"/><path transform="translate(40 16) scale(1.16)" fill="currentColor" stroke="none" d="M0-8 2.5-2.6 8-2 4 2 5 8 0 5-5 8-4 2-8-2-2.5-2.6Z"/><path transform="translate(54 21) scale(0.81)" fill="currentColor" stroke="none" d="M0-8 2.5-2.6 8-2 4 2 5 8 0 5-5 8-4 2-8-2-2.5-2.6Z"/><path transform="translate(68 26) scale(0.81)" fill="currentColor" stroke="none" d="M0-8 2.5-2.6 8-2 4 2 5 8 0 5-5 8-4 2-8-2-2.5-2.6Z"/><g transform="translate(40 40) scale(1 1)"><path d="M-3 26Q-27 18-26-4"/><path fill="currentColor" stroke="none" transform="rotate(0)" d="M-26 3Q-34 0-34-9Q-26-6-26 3M-26 4Q-25-4-18-7Q-18 0-26 4"/><path fill="currentColor" stroke="none" transform="rotate(-15)" d="M-26 3Q-34 0-34-9Q-26-6-26 3M-26 4Q-25-4-18-7Q-18 0-26 4"/><path fill="currentColor" stroke="none" transform="rotate(-30)" d="M-26 3Q-34 0-34-9Q-26-6-26 3M-26 4Q-25-4-18-7Q-18 0-26 4"/><path fill="currentColor" stroke="none" transform="rotate(-45)" d="M-26 3Q-34 0-34-9Q-26-6-26 3M-26 4Q-25-4-18-7Q-18 0-26 4"/><path fill="currentColor" stroke="none" transform="rotate(-60)" d="M-26 3Q-34 0-34-9Q-26-6-26 3M-26 4Q-25-4-18-7Q-18 0-26 4"/></g><g transform="translate(40 40) scale(-1 1)"><path d="M-3 26Q-27 18-26-4"/><path fill="currentColor" stroke="none" transform="rotate(0)" d="M-26 3Q-34 0-34-9Q-26-6-26 3M-26 4Q-25-4-18-7Q-18 0-26 4"/><path fill="currentColor" stroke="none" transform="rotate(-15)" d="M-26 3Q-34 0-34-9Q-26-6-26 3M-26 4Q-25-4-18-7Q-18 0-26 4"/><path fill="currentColor" stroke="none" transform="rotate(-30)" d="M-26 3Q-34 0-34-9Q-26-6-26 3M-26 4Q-25-4-18-7Q-18 0-26 4"/><path fill="currentColor" stroke="none" transform="rotate(-45)" d="M-26 3Q-34 0-34-9Q-26-6-26 3M-26 4Q-25-4-18-7Q-18 0-26 4"/><path fill="currentColor" stroke="none" transform="rotate(-60)" d="M-26 3Q-34 0-34-9Q-26-6-26 3M-26 4Q-25-4-18-7Q-18 0-26 4"/></g><text x="40" y="53" text-anchor="middle" font-family="Figtree" font-size="33" font-weight="800" fill="currentColor" stroke="none">5</text></svg>'
    },
    {
      en: ['Tax Exemption', 'Qualifying monetary donations'],
      zh: ['捐款免税', '符合条件的现金捐款'],
      icon: '<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" aria-hidden="true"><path d="M20 62V13h29l11 11v12M48 13v13h12M20 62l6-5 6 5 6-5"/><path d="M29 29h10m-10 9h13m-13 9h6"/><circle cx="54" cy="53" r="15"/><path d="m47 53 5 5 9-10"/></svg>'
    },
    {
      en: ['ISO 9001:2015', 'Quality management'],
      zh: ['ISO 9001:2015', '质量管理'],
      image: 'assets/img/cert-iso-9001.jpg',
      icon: '<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" aria-hidden="true"><circle cx="40" cy="40" r="29"/><ellipse cx="40" cy="40" rx="14" ry="29"/><path d="M18 21Q40 32 62 21M18 59Q40 48 62 59"/><rect x="5" y="28" width="70" height="24" fill="var(--navy-900)" stroke="none"/><text x="40" y="48" font-family="Figtree" font-weight="800" font-size="23" stroke="none" fill="currentColor" text-anchor="middle">ISO</text></svg>'
    }
  ];
  const style = document.createElement('style');
  style.textContent = `
    footer .ch-credentials {
      max-width: calc(var(--max) - 3rem);
      margin: 0 auto;
      padding: 23px 0;
      width: calc(100% - 3rem);
      display: flex;
      justify-content: space-between;
      border-block: 1px solid #ffffff21;
    }
    footer .ch-credentials + .foot-bot { border-top: 0 }
    footer .ch-credentials button {
      display: flex; align-items: center; gap: 13px;
      background: none; border: 0; padding: 0; color: white;
      font: inherit; text-align: left; cursor: pointer;
    }
    .ch-credentials button:first-child { --accent: #ffce69 }
    .ch-credentials button:nth-child(2) { --accent: #86e3ca }
    .ch-credentials button:last-child { --accent: #c7b5ff }
    .ch-credentials svg { width: 54px; height: 54px; flex: none; color: var(--accent) }
    .ch-credentials b, .ch-credentials small { display:block; line-height:1.4 }
    .ch-credentials b { font-size: 18px; font-weight: 800 }
    .ch-credentials small { font-size: 15px; color: #dce2ea; margin-top: 2px }
    .ch-credentials button:is(:hover,:focus-visible) b { color: var(--accent) }
    .ch-credentials button:focus-visible { outline: 2px solid var(--accent); outline-offset: 4px }
    .ch-proof { margin: auto; border: none; border-radius: 18px; padding: 20px; width: min(94vw,570px); color: #182438; background: white; font-size: 18px }
    .ch-proof::backdrop { background: #071222c9 }
    .ch-proof form { display:flex; align-items:center; justify-content:space-between; margin-bottom:12px }
    .ch-proof button { border:0; border-radius:50%; background:#eee9fa; width:44px; height:44px; cursor:pointer; font-size:26px }
    .ch-proof img { display:block; margin:auto; max-width:100%; max-height:70vh; width:auto }
    @media(max-width: 820px) {
      footer .ch-credentials button { flex-direction: column; text-align: center; gap: 6px }
    }
    @media(max-width: 640px) {
      footer .ch-credentials { flex-direction:column; padding:6px 0 }
      footer .ch-credentials button { flex-direction:row; text-align:left; padding:11px 0; gap:14px }
      .ch-credentials button + button { border-top:1px solid #ffffff18 }
      .ch-credentials svg { width:46px; height:46px }
    }
  `;
  document.head.append(style);
  const row = document.createElement('div');
  row.className = 'ch-credentials';
  bottom.before(row);
  const dialog = document.createElement('dialog');
  dialog.className = 'ch-proof';
  dialog.setAttribute('aria-labelledby','ch-proof-title');
  dialog.innerHTML = '<form method="dialog"><strong id="ch-proof-title"></strong><button type="submit">×</button></form><div></div>';
  document.body.append(dialog);
  const language = () => document.documentElement.lang.startsWith('zh') ? 'zh' : 'en';
  for (const item of items) {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-haspopup','dialog');
    button.innerHTML = item.icon + '<span><b></b><small></small></span>';
    button.addEventListener('click', () => {
      const lang = language();
      const title = item[lang][0];
      dialog.querySelector('strong').textContent = title;
      dialog.querySelector('button').setAttribute('aria-label', lang === 'zh' ? '关闭' : 'Close');
      const body = dialog.querySelector('div');
      if (item.image) {
        const image = new Image();
        image.alt = item[lang].join(' · ');
        image.src = item.image;
        body.replaceChildren(image);
      } else {
        body.textContent = lang === 'zh'
          ? '符合条件的现金捐款可获税务豁免。请保留收据以作报税用途。'
          : 'Qualifying monetary donations to Amitabha Foundation are eligible for tax exemption. Please keep your receipt for tax filing.';
      }
      dialog.showModal();
    });
    row.append(button);
  }
  function updateLabels() {
    items.forEach((item,i) => {
      const [title,subtitle] = item[language()];
      row.children[i].querySelector('b').textContent = title;
      row.children[i].querySelector('small').textContent = subtitle;
    });
  }
  updateLabels();
  new MutationObserver(updateLabels).observe(document.documentElement, {attributeFilter:['lang']});
})();
