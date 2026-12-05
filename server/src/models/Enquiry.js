import mongoose from 'mongoose';

const enquirySchema = new mongoose.Schema(
  {
    enquiryId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: false,
      default: null,
      index: true
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
      default: null,
      index: true
    },
    studentName: {
      type: String,
      required: true,
      trim: true
    },
    parentName: {
      type: String,
      trim: true,
      default: ''
    },
    contactNumber: {
      type: String,
      required: true,
      trim: true
    },
    classGrade: {
      type: String,
      required: true,
      trim: true
    },
    board: {
      type: String,
      trim: true,
      default: 'CBSE'
    },
    subjects: {
      type: [String],
      required: true,
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0,
        message: 'At least one subject is required'
      }
    },
    areaLocality: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    city: {
      type: String,
      trim: true,
      default: 'Visakhapatnam'
    },
    userType: {
      type: String,
      trim: true,
      default: 'Student / Parent'
    },
    preferredSchedule: {
      type: String,
      default: ''
    },
    preferredDays: {
      type: [String],
      default: []
    },
    preferredTime: {
      type: String,
      default: ''
    },
    budgetPreference: {
      type: String,
      default: ''
    },
    userRemarks: {
      type: String,
      trim: true,
      default: ''
    },
    status: {
      type: String,
      enum: [
        'new',
        'under_review',
        'awaiting_student_verification',
        'matching_tutors',
        'tutor_contacted',
        'coordination_in_progress',
        'matched',
        'completed',
        'cancelled',
        'rejected'
      ],
      default: 'new',
      index: true
    },
    assignedTutorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tutor',
      default: null,
      index: true
    },
    assignedTutorName: {
      type: String,
      default: ''
    },
    internalAdminNotes: [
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
    coordinationHistory: [
      {
        status: String,
        actor: String,
        timestamp: {
          type: Date,
          default: Date.now
        },
        notes: String
      }
    ],
    telegramNotified: {
      type: Boolean,
      default: false
    },
    telegramStatus: {
      type: String,
      enum: ['pending', 'sent', 'failed'],
      default: 'pending'
    },
    telegramError: {
      type: String,
      default: ''
    },
    telegramNotificationAt: {
      type: Date,
      default: null
    },
    telegramMessageId: {
      type: String,
      default: null
    },
    telegramAttempts: {
      type: Number,
      default: 0
    },
    telegramLastAttemptAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

enquirySchema.virtual('academicClass')
  .get(function() { return this.classGrade; })
  .set(function(v) { this.classGrade = v; });

enquirySchema.virtual('tuitionLocality')
  .get(function() { return this.areaLocality; })
  .set(function(v) { this.areaLocality = v; });

enquirySchema.virtual('subjectsNeeded')
  .get(function() { return this.subjects; })
  .set(function(v) { this.subjects = v; });

enquirySchema.virtual('remarks')
  .get(function() { return this.userRemarks; })
  .set(function(v) { this.userRemarks = v; });

export const Enquiry = mongoose.model('Enquiry', enquirySchema);
export default Enquiry;
