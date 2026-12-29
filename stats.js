const id = 'G-JXBZMWC4CD';
const key = 'runaway-wheel:stats-v1';
const panel = document.getElementById('stats');
const options = document.getElementById('stats-options');
const yes = document.getElementById('stats-yes');
const no = document.getElementById('stats-no');
const root = document.documentElement;
const en = () => root.lang === 'en';
function translate() {
  options.textContent = en() ? 'Analytics settings' : 'Ölçüm tercihleri';
  document.getElementById('stats-text').textContent = en()
    ? 'May we use Google Analytics cookies to measure visits and Google Play clicks? Google processes usage data for this purpose. Change your choice in the footer anytime.'
    : 'Ziyaretleri ve Google Play tıklamalarını ölçmek için Google Analytics çerezlerine izin verir misin? Google bu amaçla kullanım verilerini işler. Tercihini sayfanın altından değiştirebilirsin.';
  yes.textContent = en() ? 'Allow' : 'Kabul et';
  no.textContent = en() ? 'Decline' : 'Reddet';
}
translate();
new MutationObserver(translate).observe(root, {attributes:true, attributeFilter:['lang']});
options.hidden = false;
options.onclick = () => { panel.hidden = false; no.focus(); };
let enabled = false;
function tag() { window.dataLayer.push(arguments); }
function start() {
  if (enabled) return;
  enabled = true;
  window.dataLayer = window.dataLayer || [];
  tag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  tag('js', new Date());
  tag('config',id,{cookie_prefix:'rw',cookie_domain:'none',allow_google_signals:false,allow_ad_personalization_signals:false});
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.append(script);
}
function choose(allow) {
  panel.hidden = true;
  try { localStorage.setItem(key, allow ? 'yes' : 'no'); } catch {}
  if (allow) start();
  else if (enabled) {
    enabled = false;
    window['ga-disable-' + id] = true;
    for (const part of document.cookie.split(';')) {
      const name = part.trim().split('=')[0];
      if (/^rw_+ga($|_)/.test(name)) document.cookie = name + '=; Max-Age=0; Path=/';
    }
    location.reload();
  }
}
yes.onclick = () => choose(true);
no.onclick = () => choose(false);
let saved;
try { saved = localStorage.getItem(key); } catch {}
if (saved === 'yes') start();
else if (saved !== 'no') panel.hidden = false;

function trackPlay(event) {
  if (!enabled || (event.type === 'auxclick' && event.button !== 1)) return;
  const a = event.target.closest('a[href]');
  if (!a || a.hostname !== 'play.google.com' ||
      new URL(a.href).searchParams.get('id') !== 'com.atalaycorp.lastikfirlat') return;
  const placement = a.closest('nav') ? 'header' : a.closest('footer') ? 'footer' : 'hero';
  const params = {send_to:id,button_location:placement,site_language:root.lang,link_url:a.href};
  if (event.type === 'click' && event.cancelable && !event.defaultPrevented && !a.target &&
      !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey) {
    event.preventDefault();
    let moved = false;
    const go = () => { if (!moved) { moved = true; location.assign(a.href); } };
    params.event_callback = go;
    params.event_timeout = 400;
    setTimeout(go, 450);
  }
  tag('event','google_play_click',params);
}
document.addEventListener('click',trackPlay);
document.addEventListener('auxclick',trackPlay);
