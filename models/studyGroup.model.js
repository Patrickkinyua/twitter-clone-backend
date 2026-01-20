import mongoose from 'mongoose';

const studyGroupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },

    description: {
      type: String,
      default: '',
      maxlength: 500
    },

    subject: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },

    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],

    maxMembers: {
      type: Number,
      default: 20,
      min: 2,
      max: 100
    },

    isPublic: {
      type: Boolean,
      default: true
    },

    tags: [
      {
        type: String,
        trim: true
      }
    ],

    meetingSchedule: {
      day: { type: String, trim: true },
      time: { type: String, trim: true },
      location: { type: String, trim: true }
    }
  },
  {
    timestamps: true
  }
);

/* =========================
   PRE-SAVE MIDDLEWARE
   ========================= */

studyGroupSchema.pre('save', async function () {
  // Ensure admin is always included as a member
  const adminExists = this.members.some(memberId =>
    memberId.equals(this.admin)
  );

  if (!adminExists) {
    this.members.push(this.admin);
  }

  // Enforce max members limit
  if (this.members.length > this.maxMembers) {
    throw new Error('Maximum group size exceeded');
  }
});

/* =========================
   INDEXES
   ========================= */

studyGroupSchema.index({ subject: 1, name: 1 });
studyGroupSchema.index({ admin: 1 });
studyGroupSchema.index({ members: 1 });

/* =========================
   MODEL EXPORT
   ========================= */

const StudyGroup = mongoose.model('StudyGroup', studyGroupSchema);

export default StudyGroup;
