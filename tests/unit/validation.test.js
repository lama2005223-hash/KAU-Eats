import { describe, it, expect } from 'vitest';
import {
  validateRegister, validateLogin, validateReview, validateSuggestion, validateImageFile, validatePlaceForm, validateProductForm,
} from '../../src/utils/validation.js';

describe('validation', () => {
  it('registration', () => {
    expect(validateRegister({ fullName: 'Sara Ali', email: 'sara@example.com', password: 'abc12345', confirmPassword: 'abc12345' })).toEqual({});
    const e = validateRegister({ fullName: '', email: 'bad', password: 'short', confirmPassword: 'x' });
    expect(e).toEqual({ fullName: 'validation.required', email: 'validation.email', password: 'validation.passwordLength', confirmPassword: 'validation.passwordMatch' });
    expect(validateRegister({ fullName: 'Sa', email: 'a@b.co', password: 'abcdefgh', confirmPassword: 'abcdefgh' }).password).toBe('validation.passwordMix');
  });
  it('login', () => {
    expect(validateLogin({ email: '', password: '' })).toEqual({ email: 'validation.required', password: 'validation.required' });
  });
  it('reviews', () => {
    expect(validateReview({ rating: 0 }).rating).toBeDefined();
    expect(validateReview({ rating: 6 }).rating).toBeDefined();
    expect(validateReview({ rating: 3.5 }).rating).toBeDefined();
    expect(validateReview({ rating: 5, comment: 'x'.repeat(1001) }).comment).toBe('validation.tooLong');
    expect(validateReview({ rating: 4, comment: 'great' })).toEqual({});
  });
  it('suggestions', () => {
    expect(validateSuggestion({ placeId: 'p', correctionType: 'incorrectPrice', description: 'Price is now 15 SAR' })).toEqual({});
    expect(validateSuggestion({ placeId: '', correctionType: 'nope', description: 'short' })).toEqual({
      placeId: 'validation.required', correctionType: 'validation.required', description: 'validation.descriptionShort',
    });
  });
  it('images', () => {
    expect(validateImageFile({ type: 'image/png', size: 1000 })).toBe(null);
    expect(validateImageFile({ type: 'application/pdf', size: 1000 })).toBe('validation.imageType');
    expect(validateImageFile({ type: 'image/jpeg', size: 6 * 1024 * 1024 })).toBe('validation.imageSize');
  });
  it('admin forms', () => {
    expect(validatePlaceForm({ nameEn: 'X', category: 'cafe', latitude: '21.5', longitude: '' }).longitude).toBe('validation.coordinatePair');
    expect(validatePlaceForm({ nameEn: 'X', category: 'cafe', latitude: '200', longitude: '39' }).latitude).toBe('validation.coordinate');
    expect(validateProductForm({ placeId: 'p', nameEn: 'X', category: 'coffee', price: '-1' }).price).toBe('validation.price');
    expect(validateProductForm({ placeId: 'p', nameEn: 'X', category: 'coffee', price: '' })).toEqual({});
  });
});

import { isValidImagePath } from '../../src/components/admin/ImageUploader.jsx';

describe('isValidImagePath (static /public images, Student 3)', () => {
  it('accepts project image paths and https links', () => {
    expect(isValidImagePath('/images/places/place-cafe-01.jpg')).toBe(true);
    expect(isValidImagePath('/images/products/product-coffee-01.webp')).toBe(true);
    expect(isValidImagePath('https://example.com/a.jpg')).toBe(true);
  });
  it('rejects relative, wrong-folder or non-image paths', () => {
    expect(isValidImagePath('images/places/a.jpg')).toBe(false);
    expect(isValidImagePath('/assets/a.jpg')).toBe(false);
    expect(isValidImagePath('/images/places/a.txt')).toBe(false);
    expect(isValidImagePath('http://insecure.com/a.jpg')).toBe(false);
  });
});
