// Early-access requests for The Watch pilot.
const { createFormHandler, cleanText, parseContact } = require('./_lib/form-handler');

const ROLES = ['feeder', 'volunteer', 'seller'];
const CONSENT_VERSION = '2026-12-03';
const CONSENT_TEXT = 'I agree that KindEarth may store these details and contact me about early access to The Watch, as described in the Privacy Policy.';

function validate(body) {
  const fields = {};
  const name = cleanText(body.name);
  const area = cleanText(body.area);
  const contact = parseContact(body.contact);
  if (!name) fields.name = 'Please enter your name (letters only, 2 to 80 characters).';
  if (!area) fields.area = 'Please enter your city or area (2 to 80 characters).';
  if (!ROLES.includes(body.role)) fields.role = 'Please choose feeder, volunteer or seller.';
  if (!contact) fields.contact = 'Please enter a valid email address or phone number.';
  if (body.consent !== true) fields.consent = 'Please tick the box so we can contact you.';
  if (Object.keys(fields).length) return { fields };
  return { data: { name, area, role: body.role, contact } };
}

const spec = {
  collection: 'early_access',
  validate,
  okMessage: "Thank you. We'll be in touch when there's a place for you in the pilot.",
  toDocument: (data) => ({
    name: data.name,
    area: data.area,
    role: data.role,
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
