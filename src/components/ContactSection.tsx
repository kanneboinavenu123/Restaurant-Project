import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { RESTAURANT_INFO } from '../shared/menuData';
import type { InquiryValidationErrors, TableInquiry } from '../shared/types';
import {
  ALLOWED_TIME_SLOTS,
  getTodayIsoDate,
  validateInquiryInput,
} from '../shared/validation';

interface ContactSectionProps {
  onInquiryCreated?: (inquiry: TableInquiry) => void;
}

export function ContactSection({ onInquiryCreated }: ContactSectionProps) {
  const todayIso = getTodayIsoDate();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState(todayIso);
  const [timeSlot, setTimeSlot] = useState<string>('7:00 PM');
  const [guests, setGuests] = useState<string>('2');
  const [notes, setNotes] = useState('');

  const [fieldErrors, setFieldErrors] = useState<InquiryValidationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedInquiry, setConfirmedInquiry] = useState<TableInquiry | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validation = validateInquiryInput(
      {
        name,
        phone,
        date,
        timeSlot,
        guests: Number(guests),
        notes,
      },
      todayIso,
    );

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validation.sanitized),
      });

      const data = (await response.json()) as {
        inquiry?: TableInquiry;
        error?: string;
        errors?: InquiryValidationErrors;
      };

      if (!response.ok || !data.inquiry) {
        if (data.errors) {
          setFieldErrors(data.errors);
        }
        setSubmitError(data.error || 'Could not submit your table inquiry. Please try again.');
        return;
      }

      setConfirmedInquiry(data.inquiry);
      onInquiryCreated?.(data.inquiry);
    } catch {
      setSubmitError('Network error while submitting your inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setConfirmedInquiry(null);
    setName('');
    setPhone('');
    setDate(todayIso);
    setTimeSlot('7:00 PM');
    setGuests('2');
    setNotes('');
    setFieldErrors({});
    setSubmitError(null);
  };

  return (
    <section aria-labelledby="contact-heading" className="py-12 sm:py-16">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Page Heading */}
        <div className="pb-8 border-b border-[#E4E1D8]">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#5C5A54]">
              Contact, Hours &amp; Reservations
            </p>
            <h1
              id="contact-heading"
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181816] text-balance"
            >
              Visit Urban Spoon or Request a Table
            </h1>
            <p className="text-sm sm:text-base text-[#5C5A54] leading-relaxed">
              Reach our host desk directly for large private dining parties, or submit a table
              inquiry below for lunch, supper, and weekend brunch.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Contact Info, Opening Hours, Location Map */}
          <div className="lg:col-span-5 space-y-8">
            {/* Address, Phone, Email */}
            <div className="p-6 rounded-xl bg-white border border-[#E4E1D8] space-y-5">
              <h2 className="font-display text-xl font-semibold text-[#181816]">
                Restaurant Details
              </h2>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#1B4332] mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-[#181816]">Address</p>
                    <address className="not-italic text-[#5C5A54] leading-relaxed">
                      {RESTAURANT_INFO.addressLine1}
                      <br />
                      {RESTAURANT_INFO.addressLine2} ({RESTAURANT_INFO.neighborhood})
                    </address>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#1B4332] mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-[#181816]">Phone</p>
                    <a
                      href={`tel:${RESTAURANT_INFO.phone.replace(/\D/g, '')}`}
                      className="text-[#5C5A54] hover:text-[#181816] tabular-nums transition-colors"
                    >
                      {RESTAURANT_INFO.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#1B4332] mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-[#181816]">Email</p>
                    <a
                      href={`mailto:${RESTAURANT_INFO.email}`}
                      className="text-[#5C5A54] hover:text-[#181816] break-all transition-colors"
                    >
                      {RESTAURANT_INFO.email}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Opening & Closing Timings */}
            <div className="p-6 rounded-xl bg-white border border-[#E4E1D8] space-y-4">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#1B4332]" aria-hidden="true" />
                <h2 className="font-display text-xl font-semibold text-[#181816]">
                  Opening &amp; Closing Timings
                </h2>
              </div>

              <div className="divide-y divide-[#E4E1D8] text-sm">
                {RESTAURANT_INFO.hoursSchedule.map((row) => (
                  <div
                    key={row.days}
                    className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-4"
                  >
                    <div>
                      <p className="font-medium text-[#181816]">{row.days}</p>
                      <p className="text-xs text-[#5C5A54]">{row.service}</p>
                    </div>
                    <p className="text-[#181816] font-medium tabular-nums text-right shrink-0">
                      {row.hours}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Clean Architectural Location Map Card */}
            <div className="rounded-xl bg-white border border-[#E4E1D8] overflow-hidden">
              <div className="p-4 border-b border-[#E4E1D8] flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-[#181816]">Pearl District Map</p>
                  <p className="text-xs text-[#5C5A54]">Streetcar Stop: NW 10th &amp; Mercer</p>
                </div>
                <span className="text-xs font-medium text-[#1B4332]">2-hr Street Parking</span>
              </div>

              <div className="bg-[#EFEDE6] p-4">
                <svg
                  viewBox="0 0 420 220"
                  role="img"
                  aria-label="Neighborhood street map showing Urban Spoon at 418 Mercer Street in Portland Pearl District"
                  className="w-full h-auto rounded-lg border border-[#DCD8CD] bg-[#F7F6F2]"
                >
                  {/* City blocks */}
                  <rect x="24" y="20" width="95" height="62" rx="4" fill="#ECEAE2" />
                  <rect x="145" y="20" width="120" height="62" rx="4" fill="#ECEAE2" />
                  <rect x="290" y="20" width="106" height="62" rx="4" fill="#ECEAE2" />

                  <rect x="24" y="110" width="95" height="82" rx="4" fill="#ECEAE2" />
                  <rect x="145" y="110" width="120" height="82" rx="4" fill="#E3EAE5" stroke="#1B4332" strokeWidth="1.5" />
                  <rect x="290" y="110" width="106" height="82" rx="4" fill="#ECEAE2" />

                  {/* Streets */}
                  <line x1="0" y1="96" x2="420" y2="96" stroke="#D5D1C5" strokeWidth="12" />
                  <line x1="132" y1="0" x2="132" y2="220" stroke="#D5D1C5" strokeWidth="10" />
                  <line x1="278" y1="0" x2="278" y2="220" stroke="#D5D1C5" strokeWidth="10" />

                  {/* Street labels */}
                  <text x="155" y="100" fontSize="9.5" fill="#5C5A54" fontWeight="600">
                    MERCER STREET
                  </text>
                  <text
                    x="136"
                    y="72"
                    fontSize="8.5"
                    fill="#5C5A54"
                    transform="rotate(-90 136 72)"
                  >
                    NW 10TH AVE
                  </text>
                  <text
                    x="282"
                    y="72"
                    fontSize="8.5"
                    fill="#5C5A54"
                    transform="rotate(-90 282 72)"
                  >
                    NW 11TH AVE
                  </text>

                  {/* Location Marker */}
                  <circle cx="205" cy="144" r="14" fill="#1B4332" fillOpacity="0.16" />
                  <circle cx="205" cy="144" r="7" fill="#1B4332" stroke="#FFFFFF" strokeWidth="2" />
                  <text x="205" y="168" fontSize="10.5" fill="#181816" fontWeight="700" textAnchor="middle">
                    Urban Spoon · 418 Mercer
                  </text>
                </svg>
              </div>
            </div>
          </div>

          {/* Right Column: Table Inquiry Form & Confirmation Summary */}
          <div id="table-inquiry-form" className="lg:col-span-7">
            <div className="p-6 sm:p-8 rounded-xl bg-white border border-[#E4E1D8]">
              {confirmedInquiry ? (
                <div
                  data-testid="inquiry-confirmation"
                  className="space-y-6"
                  role="status"
                  aria-live="polite"
                >
                  <div className="flex items-start gap-3 pb-5 border-b border-[#E4E1D8]">
                    <CheckCircle2
                      className="w-6 h-6 text-[#1B4332] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-[#1B4332]">
                        Inquiry Received · Status: {confirmedInquiry.status}
                      </p>
                      <h2 className="font-display text-2xl font-semibold text-[#181816]">
                        Table Inquiry Submitted
                      </h2>
                      <p className="text-sm text-[#5C5A54]">
                        Thank you, {confirmedInquiry.name}. We have saved your request and our host
                        team will call to confirm table availability.
                      </p>
                    </div>
                  </div>

                  {/* Confirmation Summary Grid */}
                  <div className="p-5 rounded-lg bg-[#F7F6F2] border border-[#E4E1D8]">
                    <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E4E1D8]">
                      <span className="text-xs font-medium text-[#5C5A54]">
                        Inquiry Reference
                      </span>
                      <span className="font-mono-code text-sm font-semibold text-[#181816]">
                        {confirmedInquiry.referenceCode}
                      </span>
                    </div>

                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                      <div>
                        <dt className="text-xs text-[#5C5A54]">Guest Name</dt>
                        <dd className="mt-0.5 font-medium text-[#181816]">
                          {confirmedInquiry.name}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#5C5A54]">Phone Number</dt>
                        <dd className="mt-0.5 font-medium text-[#181816] tabular-nums">
                          {confirmedInquiry.phone}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#5C5A54]">Requested Date</dt>
                        <dd className="mt-0.5 font-medium text-[#181816] tabular-nums">
                          {confirmedInquiry.date}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#5C5A54]">Preferred Time &amp; Party</dt>
                        <dd className="mt-0.5 font-medium text-[#181816] tabular-nums">
                          {confirmedInquiry.timeSlot} · {confirmedInquiry.guests}{' '}
                          {confirmedInquiry.guests === 1 ? 'Guest' : 'Guests'}
                        </dd>
                      </div>
                      {confirmedInquiry.notes && (
                        <div className="sm:col-span-2">
                          <dt className="text-xs text-[#5C5A54]">Special Requests</dt>
                          <dd className="mt-0.5 text-[#181816]">{confirmedInquiry.notes}</dd>
                        </div>
                      )}
                    </dl>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleResetForm}
                      className="px-5 py-2.5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#133024] rounded-md transition-colors cursor-pointer"
                    >
                      Submit Another Inquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  <div className="space-y-1 pb-4 border-b border-[#E4E1D8]">
                    <h2 className="font-display text-2xl font-semibold text-[#181816]">
                      Table Inquiry Form
                    </h2>
                    <p className="text-sm text-[#5C5A54]">
                      Enter your dining details below. All inquiries are stored for host review.
                    </p>
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-lg bg-[#FDF2F2] border border-[#E5B7B7] text-sm text-[#8B1E1E]"
                    >
                      {submitError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* Name */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="inquiry-name"
                        className="block text-sm font-medium text-[#181816]"
                      >
                        Full Name <span className="text-[#8B1E1E]">*</span>
                      </label>
                      <input
                        id="inquiry-name"
                        name="name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Jordan Patel"
                        aria-invalid={Boolean(fieldErrors.name)}
                        className={`w-full px-3.5 py-2.5 text-sm rounded-md bg-white border text-[#181816] placeholder:text-[#8A867C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] ${
                          fieldErrors.name ? 'border-[#B91C1C]' : 'border-[#D8D4CA]'
                        }`}
                      />
                      {fieldErrors.name && (
                        <p className="text-xs text-[#B91C1C]">{fieldErrors.name}</p>
                      )}
                    </div>

                    {/* Phone */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="inquiry-phone"
                        className="block text-sm font-medium text-[#181816]"
                      >
                        Phone Number <span className="text-[#8B1E1E]">*</span>
                      </label>
                      <input
                        id="inquiry-phone"
                        name="phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="(503) 555-0199"
                        aria-invalid={Boolean(fieldErrors.phone)}
                        className={`w-full px-3.5 py-2.5 text-sm rounded-md bg-white border text-[#181816] placeholder:text-[#8A867C] tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] ${
                          fieldErrors.phone ? 'border-[#B91C1C]' : 'border-[#D8D4CA]'
                        }`}
                      />
                      {fieldErrors.phone && (
                        <p className="text-xs text-[#B91C1C]">{fieldErrors.phone}</p>
                      )}
                    </div>

                    {/* Date */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="inquiry-date"
                        className="block text-sm font-medium text-[#181816]"
                      >
                        Preferred Date <span className="text-[#8B1E1E]">*</span>
                      </label>
                      <input
                        id="inquiry-date"
                        name="date"
                        type="date"
                        min={todayIso}
                        required
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        aria-invalid={Boolean(fieldErrors.date)}
                        className={`w-full px-3.5 py-2.5 text-sm rounded-md bg-white border text-[#181816] tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] ${
                          fieldErrors.date ? 'border-[#B91C1C]' : 'border-[#D8D4CA]'
                        }`}
                      />
                      {fieldErrors.date && (
                        <p className="text-xs text-[#B91C1C]">{fieldErrors.date}</p>
                      )}
                    </div>

                    {/* Time Slot */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="inquiry-time"
                        className="block text-sm font-medium text-[#181816]"
                      >
                        Seating Time <span className="text-[#8B1E1E]">*</span>
                      </label>
                      <select
                        id="inquiry-time"
                        name="timeSlot"
                        value={timeSlot}
                        onChange={(e) => setTimeSlot(e.target.value)}
                        aria-invalid={Boolean(fieldErrors.timeSlot)}
                        className={`w-full px-3.5 py-2.5 text-sm rounded-md bg-white border text-[#181816] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] ${
                          fieldErrors.timeSlot ? 'border-[#B91C1C]' : 'border-[#D8D4CA]'
                        }`}
                      >
                        {ALLOWED_TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.timeSlot && (
                        <p className="text-xs text-[#B91C1C]">{fieldErrors.timeSlot}</p>
                      )}
                    </div>

                    {/* Number of Guests */}
                    <div className="space-y-1.5 sm:col-span-2">
                      <label
                        htmlFor="inquiry-guests"
                        className="block text-sm font-medium text-[#181816]"
                      >
                        Number of Guests <span className="text-[#8B1E1E]">*</span>
                      </label>
                      <input
                        id="inquiry-guests"
                        name="guests"
                        type="number"
                        min={1}
                        max={20}
                        required
                        value={guests}
                        onChange={(e) => setGuests(e.target.value)}
                        aria-invalid={Boolean(fieldErrors.guests)}
                        className={`w-full sm:max-w-[200px] px-3.5 py-2.5 text-sm rounded-md bg-white border text-[#181816] tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] ${
                          fieldErrors.guests ? 'border-[#B91C1C]' : 'border-[#D8D4CA]'
                        }`}
                      />
                      {fieldErrors.guests && (
                        <p className="text-xs text-[#B91C1C]">{fieldErrors.guests}</p>
                      )}
                    </div>

                    {/* Special Requests */}
                    <div className="space-y-1.5 sm:col-span-2">
                      <label
                        htmlFor="inquiry-notes"
                        className="block text-sm font-medium text-[#181816]"
                      >
                        Special Requests or Dietary Notes
                      </label>
                      <textarea
                        id="inquiry-notes"
                        name="notes"
                        rows={3}
                        maxLength={300}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Allergies, seating preference, or celebration note (optional)"
                        className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white border border-[#D8D4CA] text-[#181816] placeholder:text-[#8A867C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
                      />
                      {fieldErrors.notes && (
                        <p className="text-xs text-[#B91C1C]">{fieldErrors.notes}</p>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <p className="text-xs text-[#5C5A54]">
                      Parties of 8+ are seated in our Mercer Street dining alcove.
                    </p>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-6 py-3 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#133024] disabled:opacity-60 disabled:cursor-not-allowed rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B4332]"
                    >
                      {submitting ? 'Submitting Inquiry...' : 'Submit Table Inquiry'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
