// アクセス数の計測（Google アナリティクス）。説明は privacy.html
if (/(^|\.)sumutabi\.jp$/.test(location.hostname)) {
  const id = 'G-0ZT79L771T';
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', id, { allow_google_signals: false, allow_ad_personalization_signals: false });
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.appendChild(s);
}
