import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
    {
        conversation: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Conversation',
            required: true
        },

        sender: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        content: {
            type: String,
            trim: true,
            maxlength: 2000
        },

        // Image URLs (Cloudinary)
        images: [
            {
                type: String
            }
        ],

        // File attachments
        files: [
            {
                name: { type: String, required: true },
                url: { type: String, required: true },
                type: { type: String }, // MIME type
                size: { type: Number } // bytes
            }
        ],

        // When message was read
        readAt: {
            type: Date,
            default: null
        },

        // Soft delete per user (message hidden but not deleted)
        deletedFor: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User'
            }
        ],

        // Message type for system messages
        messageType: {
            type: String,
            enum: ['text', 'image', 'file', 'system'],
            default: 'text'
        }
    },
    {
        timestamps: true
    }
);

// Indexes for faster queries
messageSchema.index({ conversation: 1, createdAt: -1 });
messageSchema.index({ sender: 1 });

// Virtual to check if message has attachments
messageSchema.virtual('hasAttachments').get(function () {
    return (this.images && this.images.length > 0) ||
        (this.files && this.files.length > 0);
});

const Message = mongoose.model('Message', messageSchema);

export default Message;
