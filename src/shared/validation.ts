import type {
  CreateInquiryInput,
  InquiryStatus,
  InquiryValidationErrors,
  MenuCategory,
  MenuItem,
} from './types.ts';

export const ALLOWED_TIME_SLOTS = [
  '12:00 PM',
  '1:00 PM',
  '2:00 PM',
  '6:00 PM',
  '7:00 PM',
  '8:00 PM',
  '9:00 PM',
] as const;

export const ALLOWED_INQUIRY_STATUSES: readonly InquiryStatus[] = [
  'Pending',
  'Confirmed',
  'Seated',
  'Cancelled',
];

export function formatCurrency(price: number): string {
  return `$${price.toFixed(2)}`;
}

export function getTodayIsoDate(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function validateInquiryInput(
  raw: Record<string, unknown>,
  referenceTodayIso: string = getTodayIsoDate(),
): {
  valid: boolean;
  errors: InquiryValidationErrors;
  sanitized: CreateInquiryInput;
} {
  const errors: InquiryValidationErrors = {};

  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  const phone = typeof raw.phone === 'string' ? raw.phone.trim() : '';
  const date = typeof raw.date === 'string' ? raw.date.trim() : '';
  const timeSlot =
    typeof raw.timeSlot === 'string' && raw.timeSlot.trim().length > 0
      ? raw.timeSlot.trim()
      : '7:00 PM';
  const notes = typeof raw.notes === 'string' ? raw.notes.trim() : '';

  const parsedGuests =
    typeof raw.guests === 'number'
      ? raw.guests
      : typeof raw.guests === 'string' && raw.guests.trim() !== ''
        ? Number(raw.guests)
        : NaN;

  if (name.length < 2) {
    errors.name = 'Please enter a guest name (at least 2 characters).';
  } else if (name.length > 80) {
    errors.name = 'Guest name must be 80 characters or fewer.';
  }

  const digitsOnly = phone.replace(/\D/g, '');
  if (!phone) {
    errors.phone = 'Please enter a contact phone number.';
  } else if (!/^[+\d\s().-]+$/.test(phone) || digitsOnly.length < 7 || digitsOnly.length > 15) {
    errors.phone = 'Enter a valid phone number with 7 to 15 digits.';
  }

  if (!date) {
    errors.date = 'Please choose a dining date.';
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    errors.date = 'Date must be in YYYY-MM-DD format.';
  } else {
    const parsedDate = new Date(`${date}T00:00:00Z`);
    if (Number.isNaN(parsedDate.getTime())) {
      errors.date = 'Please provide a valid calendar date.';
    } else if (date < referenceTodayIso) {
      errors.date = 'Dining date cannot be in the past.';
    }
  }

  if (!ALLOWED_TIME_SLOTS.includes(timeSlot as (typeof ALLOWED_TIME_SLOTS)[number])) {
    errors.timeSlot = 'Please select an available seating time.';
  }

  if (!Number.isInteger(parsedGuests) || parsedGuests < 1 || parsedGuests > 20) {
    errors.guests = 'Party size must be between 1 and 20 guests.';
  }

  if (notes.length > 300) {
    errors.notes = 'Special requests must be 300 characters or fewer.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      name,
      phone,
      date,
      timeSlot,
      guests: Number.isInteger(parsedGuests) ? parsedGuests : 2,
      notes,
    },
  };
}

export function filterMenuItems(
  items: MenuItem[],
  category: 'All' | MenuCategory,
  searchQuery: string = '',
): MenuItem[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  return items.filter((item) => {
    const matchesCategory = category === 'All' || item.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    return (
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.description.toLowerCase().includes(normalizedQuery) ||
      (item.dietary ? item.dietary.toLowerCase().includes(normalizedQuery) : false)
    );
  });
}

export function isValidInquiryStatus(value: unknown): value is InquiryStatus {
  return typeof value === 'string' && ALLOWED_INQUIRY_STATUSES.includes(value as InquiryStatus);
}
