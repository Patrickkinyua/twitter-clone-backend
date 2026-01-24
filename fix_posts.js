
import mongoose from 'mongoose';
import Post from './models/post.model.js';
import Notification from './models/notification.model.js';
import Comment from './models/comment.model.js';
import dotenv from 'dotenv';

dotenv.config();

const fixPosts = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Find invalid posts
        const invalidPosts = await Post.find({
            $or: [
                { author: { $exists: false } },
                { author: null }
            ]
        });

        console.log(`Found ${invalidPosts.length} invalid posts.`);

        for (const post of invalidPosts) {
            console.log(`Deleting invalid post: ${post._id}`);

            // Delete associated data
            await Comment.deleteMany({ post: post._id });
            await Notification.deleteMany({ post: post._id });

            // Delete the post
            await Post.findByIdAndDelete(post._id);
        }

        console.log('Cleanup complete.');
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

fixPosts();
