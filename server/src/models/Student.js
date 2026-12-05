import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true
    },
    studentName: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true
    },
    parentName: {
      type: String,
      trim: true,
      default: ''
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
    classGrade: {
      type: String,
      required: [true, 'Academic class/grade is required'],
      trim: true
    },
    board: {
      type: String,
      trim: true,
      default: 'CBSE'
    },
    subjects: {
      type: [String],
      required: [true, 'At least one subject is required'],
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0,
        message: 'At least one subject is required'
      }
    },
    preferredLanguage: {
      type: String,
      trim: true,
      default: 'English & Telugu'
    },
    areaLocality: {
      type: String,
      required: [true, 'Tuition locality is required'],
      trim: true,
      index: true
    },
    fullAddress: {
      type: String,
      trim: true,
      default: ''
    },
    preferredDays: {
      type: [String],
      default: []
    },
    preferredTimings: {
      type: String,
      default: 'Evening (5:00 PM - 7:00 PM)'
    },
    learningRequirements: {
      type: String,
      trim: true,
      default: ''
    },
    remarks: {
      type: String,
      trim: true,
      default: ''
    },
    budget: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['pending', 'verified', 'rejected', 'inactive'],
      default: 'pending',
      index: true
    },
    rejectionReason: {
      type: String,
      default: ''
    },
    adminNotes: [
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
    ]
  },
  {
    timestamps: true
  }
);

// Virtual aliases for seamless compatibility across services and controllers
studentSchema.virtual('academicClass').get(function () { return this.classGrade; }).set(function (val) { this.classGrade = val; });
studentSchema.virtual('tuitionLocality').get(function () { return this.areaLocality; }).set(function (val) { this.areaLocality = val; });
studentSchema.virtual('verificationStatus').get(function () { return this.status; }).set(function (val) { this.status = val; });
studentSchema.virtual('subjectsNeeded').get(function () { return this.subjects; }).set(function (val) { this.subjects = val; });

// Method to strip private home address and admin notes for non-admin viewers
studentSchema.methods.toPermittedProfile = function (isAdmin = false) {
  const obj = this.toObject({ virtuals: true });
  if (!isAdmin) {
    delete obj.adminNotes;
    delete obj.fullAddress;
  }
  delete obj.__v;
  return obj;
};

export const Student = mongoose.model('Student', studentSchema);
export default Student;
