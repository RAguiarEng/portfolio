const measurementId = 'G-W9BK12L6K0';
const disableKey = `ga-disable-${measurementId}`;
const preferenceKey = 'portfolio.analyticsConsent';
const notice = document.querySelector('#cookie-notice');
const settings = document.querySelector('#cookie-settings');
const accept = document.querySelector('#cookie-accept');
const reject = document.querySelector('#cookie-reject');
let analyticsScript;

function applyPreference(preference) {
  const accepted = preference === 'accepted';
  window[disableKey] = !accepted;

  if (accepted && !analyticsScript) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', measurementId);

    analyticsScript = document.createElement('script');
    analyticsScript.async = true;
    analyticsScript.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.append(analyticsScript);
  }

  if (preference === 'rejected') {
    for (const name of ['_ga', `_ga_${measurementId.slice(2)}`]) {
      const expiredCookie = `${name}=; Max-Age=0; Path=/`;
      document.cookie = expiredCookie;
      if (location.hostname === 'raguiar.eng.br' || location.hostname.endsWith('.raguiar.eng.br')) {
        document.cookie = `${expiredCookie}; Domain=raguiar.eng.br`;
      }
    }
  }

  notice.hidden = accepted || preference === 'rejected';
  settings.setAttribute('aria-expanded', String(!notice.hidden));
}

function savePreference(preference) {
  try {
    localStorage.setItem(preferenceKey, preference);
  } catch {
    // A escolha ainda vale para a página aberta quando o armazenamento está bloqueado.
  }
  applyPreference(preference);
  document.querySelector('#page-heading').focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'instant' });
}

settings.hidden = false;
settings.addEventListener('click', () => {
  notice.hidden = !notice.hidden;
  settings.setAttribute('aria-expanded', String(!notice.hidden));
  if (!notice.hidden) reject.focus();
});
accept.addEventListener('click', () => savePreference('accepted'));
reject.addEventListener('click', () => savePreference('rejected'));

let preference;
try {
  preference = localStorage.getItem(preferenceKey);
} catch {
  // Sem uma preferência disponível, exibe o aviso.
}
applyPreference(preference);
