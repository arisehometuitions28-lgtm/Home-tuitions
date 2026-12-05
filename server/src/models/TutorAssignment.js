import mongoose from 'mongoose';

const tutorAssignmentSchema = new mongoose.Schema(
  {
    assignmentId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    enquiryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Enquiry',
      required: true,
      index: true
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
      index: true
    },
    tutorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tutor',
      required: true,
      index: true
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    status: {
      type: String,
      enum: [
        'proposed',
        'awaiting_tutor_response',
        'tutor_accepted',
        'tutor_declined',
        'awaiting_student_confirmation',
        'confirmed',
        'active',
        'completed',
        'cancelled'
      ],
      default: 'proposed',
      index: true
    },
    proposedSchedule: {
      type: String,
      default: ''
    },
    tuitionLocality: {
      type: String,
      default: ''
    },
    feeAgreed: {
      type: Number,
      default: null
    },
    dateAssigned: {
      type: Date,
      default: Date.now
    },
    dateResponded: {
      type: Date,
      default: null
    },
    tutorDeclineReason: {
      type: String,
      default: ''
    },
    studentDeclineReason: {
      type: String,
      default: ''
    },
    coordinationNotes: {
      type: String,
      default: ''
    },
    history: [
      {
        status: String,
        actor: String,
        timestamp: {
          type: Date,
          default: Date.now
        },
        notes: String
      }
    ]
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

tutorAssignmentSchema.virtual('assignedByAdminId')
  .get(function() { return this.assignedBy; })
  .set(function(v) { this.assignedBy = v; });

tutorAssignmentSchema.virtual('assignmentHistory')
  .get(function() { return this.history; })
  .set(function(v) {
    if (Array.isArray(v)) {
      this.history = v.map(item => ({
        status: item.status,
        actor: item.actor || (item.changedBy ? String(item.changedBy) : 'Administrator'),
        timestamp: item.timestamp || new Date(),
        notes: item.notes || item.note || ''
      }));
    }
  });

export const TutorAssignment = mongoose.model('TutorAssignment', tutorAssignmentSchema);
export default TutorAssignment;
