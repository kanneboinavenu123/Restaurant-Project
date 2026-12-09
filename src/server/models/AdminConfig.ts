import mongoose, { Schema } from 'mongoose';

export interface AdminConfigDocument {
  key: string;
  passcodeHash: string;
  updatedAt: Date;
}

const adminConfigSchema = new Schema<AdminConfigDocument>(
  {
    key: { type: String, required: true, unique: true },
    passcodeHash: { type: String, required: true },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

export const AdminConfigModel =
  (mongoose.models.AdminConfig as mongoose.Model<AdminConfigDocument> | undefined) ||
  mongoose.model<AdminConfigDocument>('AdminConfig', adminConfigSchema);
