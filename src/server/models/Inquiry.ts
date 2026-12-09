import mongoose, { Schema } from 'mongoose';
import type { InquiryStatus } from '../../shared/types.ts';

export interface InquiryDocument {
  _id: mongoose.Types.ObjectId;
  referenceCode: string;
  name: string;
  phone: string;
  date: string;
  timeSlot: string;
  guests: number;
  notes?: string;
  status: InquiryStatus;
  createdAt: Date;
  updatedAt: Date;
}

const inquirySchema = new Schema<InquiryDocument>(
  {
    referenceCode: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    phone: { type: String, required: true, trim: true, maxlength: 24 },
    date: { type: String, required: true, trim: true },
    timeSlot: { type: String, required: true, trim: true },
    guests: { type: Number, required: true, min: 1, max: 20 },
    notes: { type: String, trim: true, maxlength: 300, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Seated', 'Cancelled'],
      default: 'Pending',
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

inquirySchema.index({ createdAt: -1 });

export const InquiryModel =
  (mongoose.models.Inquiry as mongoose.Model<InquiryDocument> | undefined) ||
  mongoose.model<InquiryDocument>('Inquiry', inquirySchema);
