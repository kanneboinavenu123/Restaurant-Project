import assert from 'node:assert/strict';
import test from 'node:test';
import { INITIAL_MENU_ITEMS } from './menuData';
import {
  filterMenuItems,
  formatCurrency,
  isValidInquiryStatus,
  validateInquiryInput,
} from './validation';

test('validateInquiryInput accepts valid table inquiry payload', () => {
  const result = validateInquiryInput(
    {
      name: '  Clara Jensen  ',
      phone: '(503) 555-0192',
      date: '2026-12-10',
      timeSlot: '7:00 PM',
      guests: 4,
      notes: 'Window table if available',
    },
    '2026-12-08',
  );

  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
  assert.equal(result.sanitized.name, 'Clara Jensen');
  assert.equal(result.sanitized.guests, 4);
});

test('validateInquiryInput rejects past dates, invalid phones, and out-of-range guest counts', () => {
  const result = validateInquiryInput(
    {
      name: 'A',
      phone: '123',
      date: '2026-12-01',
      timeSlot: '11:45 PM',
      guests: 25,
    },
    '2026-12-08',
  );

  assert.equal(result.valid, false);
  assert.ok(result.errors.name);
  assert.ok(result.errors.phone);
  assert.ok(result.errors.date);
  assert.ok(result.errors.timeSlot);
  assert.ok(result.errors.guests);
});

test('filterMenuItems filters by category and search query', () => {
  const starters = filterMenuItems(INITIAL_MENU_ITEMS, 'Starters');
  assert.ok(starters.length > 0);
  assert.ok(starters.every((item) => item.category === 'Starters'));

  const salmonSearch = filterMenuItems(INITIAL_MENU_ITEMS, 'All', 'salmon');
  assert.equal(salmonSearch.length, 1);
  assert.equal(salmonSearch[0]?.name, 'Pan-Seared Atlantic Salmon');

  const mismatch = filterMenuItems(INITIAL_MENU_ITEMS, 'Beverages', 'salmon');
  assert.equal(mismatch.length, 0);
});

test('formatCurrency formats USD prices consistently', () => {
  assert.equal(formatCurrency(14), '$14.00');
  assert.equal(formatCurrency(32.5), '$32.50');
});

test('isValidInquiryStatus validates allowed statuses only', () => {
  assert.equal(isValidInquiryStatus('Pending'), true);
  assert.equal(isValidInquiryStatus('Confirmed'), true);
  assert.equal(isValidInquiryStatus('Seated'), true);
  assert.equal(isValidInquiryStatus('Cancelled'), true);
  assert.equal(isValidInquiryStatus('Archived'), false);
  assert.equal(isValidInquiryStatus({ $ne: '' }), false);
});
