import mongoose from 'mongoose';

const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    },

    

    images: [
      {
        type: String
      }
    ],

    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],

    comments: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Comment'
      }
    ],

    // 👇 THIS IS THE KEY FIX
    visibility: {
      type: String,
      enum: ['public', 'group', 'private'],
      default: 'public'
    },

    // Optional: for rooms / study groups
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'StudyGroup',
      default: null
    }
  },
  {
    timestamps: true
  }
);

/* =========================
   INDEXES FOR FEED SPEED
   ========================= */

postSchema.index({ createdAt: -1 });
postSchema.index({ visibility: 1 });
postSchema.index({ author: 1 });

const Post = mongoose.model('Post', postSchema);
export default Post;
