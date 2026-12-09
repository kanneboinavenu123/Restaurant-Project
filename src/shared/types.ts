export type MenuCategory = 'Starters' | 'Main Course' | 'Beverages';

export type DietaryTag = 'Vegetarian' | 'Gluten-Free' | 'Chef Signature' | 'Non-Alcoholic';

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  description: string;
  dietary?: DietaryTag;
  featured?: boolean;
}

export type InquiryStatus = 'Pending' | 'Confirmed' | 'Seated' | 'Cancelled';

export interface TableInquiry {
  id: string;
  referenceCode: string;
  name: string;
  phone: string;
  date: string;
  timeSlot: string;
  guests: number;
  notes?: string;
  status: InquiryStatus;
  createdAt: string;
}

export interface CreateInquiryInput {
  name: string;
  phone: string;
  date: string;
  timeSlot: string;
  guests: number;
  notes?: string;
}

export interface InquiryValidationErrors {
  name?: string;
  phone?: string;
  date?: string;
  timeSlot?: string;
  guests?: string;
  notes?: string;
}

export interface InquiryCounts {
  total: number;
  pending: number;
  confirmed: number;
  seated: number;
  cancelled: number;
}
