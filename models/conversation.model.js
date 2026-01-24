import mongoose from 'mongoose';

const conversationSchema = new mongoose.Schema(
    {
        participants: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
                required: true
            }
        ],

        // 'active' = normal conversation
        // 'pending' = message request (non-mutual followers)
        // 'blocked' = blocked by one user
        status: {
            type: String,
            enum: ['active', 'pending', 'blocked'],
            default: 'pending'
        },

        // Who initiated the conversation (for pending requests)
        requestedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },

        // Last message preview
        lastMessage: {
            content: { type: String, default: '' },
            sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
            createdAt: { type: Date, default: Date.now }
        },

        // Unread count per user (keyed by string ID)
        unreadCounts: {
            type: Map,
            of: Number,
            default: new Map()
        }
    },
    {
        timestamps: true
    }
);

// Indexes for faster queries
conversationSchema.index({ participants: 1 });
conversationSchema.index({ 'participants': 1, status: 1 });
conversationSchema.index({ updatedAt: -1 });

// Find conversation between two users
conversationSchema.statics.findBetweenUsers = async function (userId1, userId2) {
    return this.findOne({
        participants: { $all: [userId1, userId2] }
    });
};

// Check if users mutually follow each other
conversationSchema.statics.areMutualFollowers = async function (user1, user2) {
    const User = mongoose.model('User');
    const [u1, u2] = await Promise.all([
        User.findById(user1).select('following followers'),
        User.findById(user2).select('following followers')
    ]);

    if (!u1 || !u2) return false;

    const u1FollowsU2 = u1.following.some(id => id.toString() === user2.toString());
    const u2FollowsU1 = u2.following.some(id => id.toString() === user1.toString());

    return u1FollowsU2 && u2FollowsU1;
};

const Conversation = mongoose.model('Conversation', conversationSchema);

export default Conversation;
