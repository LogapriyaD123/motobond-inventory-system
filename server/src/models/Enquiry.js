import mongoose from 'mongoose';

const enquirySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Contact name is required'],
      trim: true,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Business email is required'],
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    tapeCategory: {
      type: String,
      trim: true,
      default: 'General Automotive Tapes',
    },
    estimatedMonthlyVolume: {
      type: String,
      trim: true,
      default: '',
    },
    message: {
      type: String,
      required: [true, 'Enquiry message is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['new', 'reviewed', 'contacted'],
      default: 'new',
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('Enquiry', enquirySchema);
