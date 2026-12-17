/* "Notify me about new apps" sign-up. Stored by our Vercel function, which re-checks everything. */
(function(){
  var isLocal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var ENDPOINT = isLocal ? '/api/notify' : 'https://kindearth-website.vercel.app/api/notify';

  document.querySelectorAll('[data-notify-form]').forEach(function(form){
    var startedAt = Date.now();
    var contact = form.querySelector('[name="contact"]');
    var consent = form.querySelector('[name="consent"]');
    var honeypot = form.querySelector('[name="website"]');
    var button = form.querySelector('button[type="submit"]');
    var status = form.querySelector('[data-status]');
    var errContact = form.querySelector('[data-error="contact"]');
    var errConsent = form.querySelector('[data-error="consent"]');
    var done = document.getElementById(form.getAttribute('data-success'));

    function setStatus(msg, isError){ status.textContent = msg || ''; status.classList.toggle('is-error', !!isError); }
    function showErrors(errors){
      errContact.textContent = errors.contact || '';
      errConsent.textContent = errors.consent || '';
      contact.setAttribute('aria-invalid', errors.contact ? 'true' : 'false');
      if (errors.contact) contact.focus(); else if (errors.consent) consent.focus();
    }
    function contactOk(v){
      var s = v.trim();
      if (s.indexOf('@') !== -1) return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) && s.length <= 254;
      return /^\+?\d{7,15}$/.test(s.replace(/[\s().-]/g, ''));
    }

    form.addEventListener('submit', async function(ev){
      ev.preventDefault();
      setStatus('');
      var errors = {};
      if (!contactOk(contact.value)) errors.contact = 'Please enter a valid email address or phone number.';
      if (!consent.checked) errors.consent = 'Please tick the box so we can contact you.';
      showErrors(errors);
      if (errors.contact || errors.consent) return;

      button.disabled = true;
      button.classList.add('is-sending');
      setStatus('Sending…');
      try {
        var res = await fetch(ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contact: contact.value, consent: consent.checked, website: honeypot.value, startedAt: startedAt })
        });
        var data = {};
        try { data = await res.json(); } catch (e) {}
        if (res.ok) {
          // let the progress bar finish before swapping in the tick
          button.classList.add('is-complete');
          await new Promise(function (r) { setTimeout(r, 350); });
          setStatus('');
          form.hidden = true;
          done.hidden = false;
          done.focus();
        } else {
          if (data.fields) showErrors(data.fields);
          setStatus(data.error || 'Something went wrong. Please try again.', true);
        }
      } catch (e) {
        setStatus("We couldn't send that. Check your connection and try again.", true);
      } finally {
        button.disabled = false;
        button.classList.remove('is-sending', 'is-complete');
      }
    });
  });
})();
