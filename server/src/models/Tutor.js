import mongoose from 'mongoose';

const tutorSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true
    },
    fullName: {
      type: String,
      required: [true, 'Tutor full name is required'],
      trim: true
    },
    contactNumber: {
      type: String,
      required: [true, 'Contact number is required'],
      trim: true
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: ''
    },
    qualification: {
      type: String,
      required: [true, 'Educational qualification is required'],
      trim: true
    },
    university: {
      type: String,
      trim: true,
      default: ''
    },
    subjectsTaught: {
      type: [String],
      required: [true, 'At least one subject taught is required'],
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0,
        message: 'At least one subject is required'
      }
    },
    classesTaught: {
      type: [String],
      required: [true, 'At least one class level taught is required']
    },
    experienceYears: {
      type: Number,
      default: 0,
      min: 0
    },
    languagesSpoken: {
      type: [String],
      default: ['English', 'Telugu']
    },
    areasServed: {
      type: [String],
      required: [true, 'At least one locality served is required'],
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0,
        message: 'At least one service locality is required'
      }
    },
    preferredDays: {
      type: [String],
      default: []
    },
    preferredTimeSlots: {
      type: [String],
      default: []
    },
    expectedFeeMonthly: {
      type: Number,
      default: null
    },
    expectedFeeRange: {
      type: String,
      default: ''
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'under_review', 'approved', 'rejected', 'suspended'],
      default: 'pending',
      index: true
    },
    rejectionReason: {
      type: String,
      default: ''
    },
    suspensionReason: {
      type: String,
      default: ''
    },
    supportingDocuments: {
      type: [String],
      default: []
    },
    adminVerificationNotes: [
      {
        text: String,
        by: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User'
        },
        date: {
          type: Date,
          default: Date.now
        }
      }
    ],
    approvedAt: {
      type: Date,
      default: null
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    accountStatus: {
      type: String,
      enum: ['active', 'inactive', 'suspended'],
      default: 'active',
      index: true
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true
    },
    isPubliclyVisible: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Virtual aliases for seamless compatibility across services and controllers
tutorSchema.virtual('localityAreas').get(function () { return this.areasServed; }).set(function (val) { this.areasServed = val; });
tutorSchema.virtual('preferredAreas').get(function () { return this.areasServed; }).set(function (val) { this.areasServed = val; });
tutorSchema.virtual('teachingExperienceYears').get(function () { return this.experienceYears; }).set(function (val) { this.experienceYears = val; });
tutorSchema.virtual('feePerHour').get(function () { return this.expectedFeeMonthly; }).set(function (val) { this.expectedFeeMonthly = val; });

// Method to format public profile without private contact info or admin notes
tutorSchema.methods.toPublicDirectoryProfile = function () {
  return {
    _id: this._id,
    id: this._id,
    fullName: this.fullName,
    qualification: this.qualification,
    university: this.university,
    subjects: this.subjectsTaught,
    subjectsTaught: this.subjectsTaught,
    classes: this.classesTaught,
    classesTaught: this.classesTaught,
    experienceYears: this.experienceYears,
    languages: this.languagesSpoken,
    preferredAreas: this.areasServed,
    areasServed: this.areasServed,
    verificationStatus: this.verificationStatus,
    accountStatus: this.accountStatus,
    isActive: this.isActive,
    verifiedBadge: this.verificationStatus === 'approved' && this.isActive
  };
};

export const Tutor = mongoose.model('Tutor', tutorSchema);
export default Tutor;
