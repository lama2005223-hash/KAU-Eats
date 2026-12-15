import {
  ALLOWED_IMAGE_TYPES, MAX_IMAGE_MB, REVIEW_MAX_LENGTH, SUGGESTION_MIN_LENGTH, SUGGESTION_MAX_LENGTH,
  CORRECTION_TYPES, PLACE_CATEGORIES, PRODUCT_CATEGORIES,
} from './constants.js';

/** Each validator returns an object of { field: i18nKey } — empty when valid. */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const isValidEmail = (email) => EMAIL_RE.test(String(email || '').trim());

/** Password: at least 8 characters with at least one letter and one number. */
export function passwordIssues(pw = '') {
  if (!pw) return 'validation.required';
  if (pw.length < 8) return 'validation.passwordLength';
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return 'validation.passwordMix';
  return null;
}

export function validateRegister({ fullName, email, password, confirmPassword }) {
  const e = {};
  if (!fullName?.trim()) e.fullName = 'validation.required';
  else if (fullName.trim().length < 2 || fullName.trim().length > 80) e.fullName = 'validation.nameLength';
  if (!email?.trim()) e.email = 'validation.required';
  else if (!isValidEmail(email)) e.email = 'validation.email';
  const pw = passwordIssues(password);
  if (pw) e.password = pw;
  if (!confirmPassword) e.confirmPassword = 'validation.required';
  else if (password !== confirmPassword) e.confirmPassword = 'validation.passwordMatch';
  return e;
}

export function validateLogin({ email, password }) {
  const e = {};
  if (!email?.trim()) e.email = 'validation.required';
  else if (!isValidEmail(email)) e.email = 'validation.email';
  if (!password) e.password = 'validation.required';
  return e;
}

export function validateReview({ rating, comment }) {
  const e = {};
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) e.rating = 'validation.rating';
  if (comment && comment.length > REVIEW_MAX_LENGTH) e.comment = 'validation.tooLong';
  return e;
}

export function validateSuggestion({ placeId, correctionType, description }) {
  const e = {};
  if (!placeId) e.placeId = 'validation.required';
  if (!CORRECTION_TYPES.includes(correctionType)) e.correctionType = 'validation.required';
  const len = (description || '').trim().length;
  if (len < SUGGESTION_MIN_LENGTH) e.description = 'validation.descriptionShort';
  else if (len > SUGGESTION_MAX_LENGTH) e.description = 'validation.tooLong';
  return e;
}

export function validateImageFile(file) {
  if (!file) return null;
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return 'validation.imageType';
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) return 'validation.imageSize';
  return null;
}

const coordOk = (v, lim) => v === '' || v === null || v === undefined || (Number.isFinite(Number(v)) && Math.abs(Number(v)) <= lim);

export function validatePlaceForm(f) {
  const e = {};
  if (!f.nameEn?.trim()) e.nameEn = 'validation.required';
  if (!PLACE_CATEGORIES.includes(f.category)) e.category = 'validation.required';
  if (!coordOk(f.latitude, 90)) e.latitude = 'validation.coordinate';
  if (!coordOk(f.longitude, 180)) e.longitude = 'validation.coordinate';
  const hasLat = f.latitude !== '' && f.latitude !== null && f.latitude !== undefined;
  const hasLng = f.longitude !== '' && f.longitude !== null && f.longitude !== undefined;
  if (hasLat !== hasLng) e.longitude = 'validation.coordinatePair';
  return e;
}

export function validateProductForm(f) {
  const e = {};
  if (!f.placeId) e.placeId = 'validation.required';
  if (!f.nameEn?.trim()) e.nameEn = 'validation.required';
  if (!PRODUCT_CATEGORIES.includes(f.category)) e.category = 'validation.required';
  if (f.price !== '' && f.price !== null && f.price !== undefined) {
    const n = Number(f.price);
    if (!Number.isFinite(n) || n < 0 || n > 10000) e.price = 'validation.price';
  }
  return e;
}
