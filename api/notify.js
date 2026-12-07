// "Notify me" sign-ups: people who want to hear when a new KindEarth app is ready.
const { createFormHandler, parseContact } = require('./_lib/form-handler');

const CONSENT_VERSION = '2026-12-05';
const CONSENT_TEXT = 'I agree that KindEarth may store my email address or phone number and contact me when a new KindEarth app is ready to try, as described in the Privacy Policy.';

function validate(body) {
  const fields = {};
  const contact = parseContact(body.contact);
  if (!contact) fields.contact = 'Please enter a valid email address or phone number.';
  if (body.consent !== true) fields.consent = 'Please tick the box so we can contact you.';
  if (Object.keys(fields).length) return { fields };
  return { data: { contact } };
}

const spec = {
  collection: 'app_updates',
  validate,
  okMessage: "You're on the list. We'll tell you when a new KindEarth app is ready to try.",
  toDocument: (data) => ({
    contactType: data.contact.type,
    contact: data.contact.value,
    consent: true,
    consentVersion: CONSENT_VERSION,
    consentText: CONSENT_TEXT,
  }),
};

const createHandler = (options) => createFormHandler(spec, options);

module.exports = createHandler();
module.exports.createHandler = createHandler;
module.exports.validate = validate;
