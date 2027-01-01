'use strict';
/* Prepared sign-up for review. Not linked from tester/index.html while pending.
   No network requests, cookies or browser storage: this only builds a mailto URI. */
(function (root) {
  const RECIPIENT = 'hello@ruleoftwoaudit.com';
  const SYSTEMS = ['', 'Android', 'iOS'];

  function buildMailto(email, os) {
    const address = typeof email === 'string' ? email.trim() : '';
    const system = os == null ? '' : os;
    if (address.length > 254 || !/^[^\s@<>(),;:"\[\]\\]+@[^\s@<>(),;:"\[\]\\]+\.[^\s@<>(),;:"\[\]\\]+$/.test(address) || /[\u0000-\u001f\u007f]/.test(address)) {
      throw new Error('Enter a valid email address.');
    }
    if (!SYSTEMS.includes(system)) throw new Error('Choose a valid phone operating system.');
    let body = "I'd like to join the RuleOfTwo tester programme.\r\n\r\nEmail: " + address;
    if (system) body += '\r\nPhone OS: ' + system;
    return 'mailto:' + RECIPIENT +
      '?subject=' + encodeURIComponent('RuleOfTwo tester programme') +
      '&body=' + encodeURIComponent(body);
  }

  if (typeof module === 'object' && module.exports) module.exports = { buildMailto };
  if (!root.document) return;
  root.document.addEventListener('DOMContentLoaded', function () {
    const form = root.document.getElementById('tester-signup');
    if (!form) return;
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      const fields = root.document.getElementById('tester-fields');
      if (!fields || fields.disabled || !form.reportValidity()) return;
      const input = root.document.getElementById('tester-email');
      try {
        root.location.href = buildMailto(input.value, root.document.getElementById('tester-os').value);
      } catch (error) {
        input.setCustomValidity(error.message);
        input.reportValidity();
      }
    });
    root.document.getElementById('tester-email').addEventListener('input', function () {
      this.setCustomValidity('');
    });
  });
})(typeof window !== 'undefined' ? window : globalThis);
