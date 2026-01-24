
import mongoose from 'mongoose';
import Post from './models/post.model.js';
import dotenv from 'dotenv';

dotenv.config();

const checkPosts = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const postsWithoutAuthor = await Post.find({ author: { $exists: false } });
    console.log(`Found ${postsWithoutAuthor.length} posts without author.`);
    
    if (postsWithoutAuthor.length > 0) {
      console.log('IDs of posts without author:', postsWithoutAuthor.map(p => p._id));
    }
    
    // Also check for author being null
    const postsWithNullAuthor = await Post.find({ author: null });
    console.log(`Found ${postsWithNullAuthor.length} posts with null author.`);
    if (postsWithNullAuthor.length > 0) {
        console.log('IDs of posts with null author:', postsWithNullAuthor.map(p => p._id));
    }

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

checkPosts();
