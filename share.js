// "Share this app" button.
// Phones and most modern browsers open their own share sheet (WhatsApp, Messages, Mail...).
// Browsers without one get a small set of direct links instead.
(() => {
  const SHARE_URL = 'https://iow-beach-walk.pages.dev/';
  const SHARE_TITLE = 'Isle of Wight Beach Walk';
  const SHARE_TEXT = 'Handy little app for Isle of Wight beach walks - it shows the best time to go based on the tide and the weather.';
  const STATUS_VISIBLE_MS = 3000;
  const USER_CANCELLED = 'AbortError';

  const shareButton = document.getElementById('btnShare');
  const optionsPanel = document.getElementById('shareOptions');
  const statusEl = document.getElementById('shareStatus');
  if (!shareButton || !optionsPanel || !statusEl) return;

  const messageWithLink = `${SHARE_TEXT} ${SHARE_URL}`;
  let statusTimer = null;

  function showStatus(message) {
    statusEl.textContent = message;
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => { statusEl.textContent = ''; }, STATUS_VISIBLE_MS);
  }

  function showOptions() {
    optionsPanel.hidden = false;
    shareButton.setAttribute('aria-expanded', 'true');
  }

  function toggleOptions() {
    optionsPanel.hidden = !optionsPanel.hidden;
    shareButton.setAttribute('aria-expanded', String(!optionsPanel.hidden));
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(SHARE_URL);
      showStatus('Link copied');
    } catch (e) {
      // Clipboard blocked (older browser or permissions) - show the link so it can be copied by hand.
      clearTimeout(statusTimer);
      statusEl.textContent = SHARE_URL;
    }
  }

  async function onShareClick() {
    if (typeof navigator.share !== 'function') {
      toggleOptions();
      return;
    }
    try {
      await navigator.share({ title: SHARE_TITLE, text: SHARE_TEXT, url: SHARE_URL });
    } catch (e) {
      if (e && e.name === USER_CANCELLED) return;
      showOptions();
    }
  }

  document.getElementById('shareWhatsApp').href =
    `https://wa.me/?text=${encodeURIComponent(messageWithLink)}`;
  document.getElementById('shareText').href =
    `sms:?&body=${encodeURIComponent(messageWithLink)}`;
  document.getElementById('shareEmail').href =
    `mailto:?subject=${encodeURIComponent(SHARE_TITLE)}&body=${encodeURIComponent(messageWithLink)}`;
  document.getElementById('shareCopy').addEventListener('click', copyLink);
  shareButton.addEventListener('click', onShareClick);
})();
