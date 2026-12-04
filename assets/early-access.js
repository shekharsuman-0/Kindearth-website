/* Early-access form: stored by our Vercel function, which re-checks everything. */
(function(){
  var form = document.getElementById('ea-form');
  if (!form) return;
  var isLocal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var ENDPOINT = isLocal ? '/api/early-access' : 'https://kindearth-website.vercel.app/api/early-access';
  var startedAt = Date.now();
  var statusEl = document.getElementById('ea-status');
  var submitBtn = document.getElementById('ea-submit');
  var success = document.getElementById('ea-success');
  var inputs = {
    name: document.getElementById('ea-name'),
    area: document.getElementById('ea-area'),
    contact: document.getElementById('ea-contact'),
    consent: document.getElementById('ea-consent')
  };
  var TEXT_RE = /^[\p{L}\p{M}\p{N} .,'’()&\/-]+$/u;

  function setError(field, msg){
    var el = document.getElementById('ea-err-' + field);
    if (el) el.textContent = msg || '';
    if (inputs[field]) inputs[field].setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function setStatus(msg, isError){
    statusEl.textContent = msg || '';
    statusEl.classList.toggle('is-error', !!isError);
  }
  function textOk(v){
    var s = v.replace(/\s+/g, ' ').trim();
    return s.length >= 2 && s.length <= 80 && TEXT_RE.test(s) && !/(https?|www\.)/i.test(s);
  }
  function contactOk(v){
    var s = v.trim();
    if (s.indexOf('@') !== -1) return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) && s.length <= 254;
    return /^\+?\d{7,15}$/.test(s.replace(/[\s().-]/g, ''));
  }
  function selectedRole(){
    var r = form.querySelector('input[name="role"]:checked');
    return r ? r.value : '';
  }
  function validate(){
    var errors = {};
    if (!textOk(inputs.name.value)) errors.name = 'Please enter your name (letters only, 2 to 80 characters).';
    if (!textOk(inputs.area.value)) errors.area = 'Please enter your city or area (2 to 80 characters).';
    if (!selectedRole()) errors.role = 'Please choose feeder, volunteer or seller.';
    if (!contactOk(inputs.contact.value)) errors.contact = 'Please enter a valid email address or phone number.';
    if (!inputs.consent.checked) errors.consent = 'Please tick the box so we can contact you.';
    return errors;
  }
  function showErrors(errors){
    ['name', 'area', 'role', 'contact', 'consent'].forEach(function(f){ setError(f, errors[f]); });
    var first = ['name', 'area', 'role', 'contact', 'consent'].filter(function(f){ return errors[f]; })[0];
    if (first){
      var target = first === 'role' ? form.querySelector('input[name="role"]') : inputs[first];
      if (target) target.focus();
    }
  }

  form.addEventListener('submit', async function(ev){
    ev.preventDefault();
    setStatus('');
    var errors = validate();
    showErrors(errors);
    if (Object.keys(errors).length) return;

    submitBtn.disabled = true;
    setStatus('Sending…');
    try{
      var res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: inputs.name.value,
          area: inputs.area.value,
          role: selectedRole(),
          contact: inputs.contact.value,
          consent: inputs.consent.checked,
          website: document.getElementById('ea-website').value,
          startedAt: startedAt
        })
      });
      var data = {};
      try { data = await res.json(); } catch (e) {}
      if (res.ok){
        setStatus("");
        form.hidden = true;
        success.hidden = false;
        success.focus();
      } else {
        if (data.fields) showErrors(data.fields);
        setStatus(data.error || 'Something went wrong. Please try again.', true);
      }
    }catch(err){
      setStatus("We couldn't send that. Check your connection and try again.", true);
    }finally{
      submitBtn.disabled = false;
    }
  });
})();
