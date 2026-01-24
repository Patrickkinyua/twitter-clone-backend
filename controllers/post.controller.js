import User from "../models/user.model.js";
import Post from "../models/post.model.js";
import Comment from "../models/comment.model.js";
import Notification from "../models/notification.model.js";
import mongoose from "mongoose";
export const createPost = async (req, res) => {
  try {
    const { content, images } = req.body;
    const userId = req.userId;

    // Validate user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Validate content
    if (!content || content.trim() === "") {
      return res.status(400).json({ message: "Post content cannot be empty" });
    }

    // Validate images array
    const validImages = images && Array.isArray(images) ? images.filter(img => typeof img === 'string' && img.trim()) : [];

    const newPost = new Post({
      author: userId,
      content: content.trim(),
      images: validImages,
    });

    await newPost.save();
    await newPost.populate('author', 'username profileimg fullname');

    return res.status(201).json(newPost);
  } catch (error) {
    console.error("Error creating post:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getAllPosts = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    // Fetch posts with author and comments populated, sorted by creation date
    const posts = await Post.find({})
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('author', 'username profileimg fullname')
      .populate({
        path: 'comments',
        populate: {
          path: 'author',
          select: 'username profileimg fullname'
        }
      });

    const totalPosts = await Post.countDocuments();
    const totalPages = Math.ceil(totalPosts / limit);

    res.status(200).json({
      success: true,
      posts,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalPosts,
        postsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error("Error fetching all posts:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getPostById = async (req, res) => {
  try {
    const { id } = req.params;

    const post = await Post.findById(id)
      .populate('author', 'username profileimg fullname')
      .populate({
        path: 'comments',
        populate: { path: 'author', select: 'username profileimg fullname' }
      });

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    res.status(200).json(post);
  } catch (error) {
    console.error("Error fetching post:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { content, images } = req.body;
    const userId = req.userId;

    // Find the post
    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    // Check authorization
    if (post.user.toString() !== userId) {
      return res.status(403).json({ message: "Not authorized to update this post" });
    }

    // Validate content
    if (content !== undefined) {
      if (!content.trim()) {
        return res.status(400).json({ message: "Post content cannot be empty" });
      }
      post.content = content.trim();
    }

    // Update images if provided
    if (images !== undefined) {
      if (!Array.isArray(images)) {
        return res.status(400).json({ message: "Images must be an array" });
      }
      post.images = images.filter(img => typeof img === 'string' && img.trim());
    }

    await post.save();
    await post.populate('user', 'username profileimg fullname');

    res.status(200).json({ message: "Post updated successfully", post });
  } catch (error) {
    console.error("Error updating post:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    // Find the post
    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    // Check authorization
    if (post.user.toString() !== userId) {
      return res.status(403).json({ message: "Not authorized to delete this post" });
    }

    // Delete all comments associated with this post
    await Comment.deleteMany({ post: id });

    // Delete all notifications related to this post
    await Notification.deleteMany({ post: id });

    // Delete the post
    await Post.findByIdAndDelete(id);

    res.status(200).json({ message: "Post deleted successfully" });
  } catch (error) {
    console.error("Error deleting post:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const likePost = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    // Find the post
    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    // Check if user already liked the post
    const isLiked = post.likes.includes(userId);

    if (isLiked) {
      // Unlike the post
      await post.updateOne({ $pull: { likes: userId } });

      // Remove like notification
      try {
        await Notification.deleteOne({ from: userId, to: post.user, type: 'like', post: id });
      } catch (err) {
        console.error("Failed to remove notification:", err);
      }

      return res.status(200).json({ message: "Post unliked" });
    } else {
      // Like the post
      await post.updateOne({ $push: { likes: userId } });

      // Create like notification
      try {
        const exists = await Notification.findOne({ from: userId, to: post.author, type: 'like', post: id });
        if (!exists) {
          await Notification.create({
            from: userId,
            to: post.author,
            type: 'like',
            post: id
          });
        }
      } catch (err) {
        console.error("Failed to create notification:", err);
      }

      return res.status(200).json({ message: "Post liked" });
    }
  } catch (error) {
    console.error("Error liking post:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const commentPost = async (req, res) => {
  try {
    console.log('=== Comment Request ===');
    console.log('Params:', req.params);
    console.log('Body:', req.body);
    console.log('User ID from auth:', req.userId);
    console.log('Headers:', {
      authorization: req.headers.authorization ? 'present' : 'missing',
      'content-type': req.headers['content-type']
    });

    const { id } = req.params;
    const { content, images } = req.body;
    const userId = req.userId;

    // Validate content and userId
    if (!content || content.trim() === "") {
      console.error('Validation failed: Comment content is empty');
      return res.status(400).json({ message: "Comment content cannot be empty" });
    }

    // Validate images array
    const validImages = images && Array.isArray(images) ? images.filter(img => typeof img === 'string' && img.trim()) : [];

    if (!userId) {
      const errorMsg = 'No userId found in request. Check if auth middleware is properly set up.';
      console.error(errorMsg);
      return res.status(401).json({
        message: "User not authenticated",
        error: errorMsg,
        receivedUserId: userId,
        authHeader: req.headers.authorization
      });
    }

    try {
      // Find the post
      const post = await Post.findById(id);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      // Safety checks for corrupt data
      if (!post.author) {
        console.error(`Post ${id} is missing author field. Cannot add comment.`);
        return res.status(404).json({ message: "Post not found or unavailable" });
      }

      // Verify user exists
      console.log('Looking up user with ID:', userId);
      const user = await User.findById(userId);
      if (!user) {
        console.error(`User not found with ID: ${userId}`);
        return res.status(404).json({
          message: "User not found",
          userId: userId
        });
      }

      console.log('Creating comment with:', {
        author: userId,
        post: id,
        content: content.trim(),
        imagesCount: validImages.length
      });

      // Log userId type and value
      console.log('User ID type:', typeof userId);
      console.log('User ID value:', userId);

      // Create the comment with explicit ObjectId conversion
      const commentData = {
        author: new mongoose.Types.ObjectId(userId),
        post: new mongoose.Types.ObjectId(id),
        content: content.trim(),
        images: validImages,
      };

      console.log('Comment data before creation:', JSON.stringify(commentData, null, 2));

      const newComment = new Comment(commentData);

      // Manually validate before saving
      try {
        await newComment.validate();
        console.log('Comment validation successful');
      } catch (validationError) {
        console.error('Comment validation failed:', validationError);
        return res.status(400).json({
          message: 'Validation error',
          error: validationError.message,
          errors: validationError.errors
        });
      }

      await newComment.save();
      console.log('Comment saved successfully:', newComment);

      // Add comment to post
      post.comments.push(newComment._id);
      await post.save();

      // Populate author details for the response
      const populatedComment = await Comment.findById(newComment._id)
        .populate('author', 'username profileimg fullname')
        .lean();

      // Emit WebSocket event for real-time updates
      const io = req.app.get('io');
      if (io) {
        io.emit(`post:${id}:comment`, populatedComment);
      }

      return res.status(201).json({
        message: "Comment added successfully",
        comment: populatedComment
      });

    } catch (error) {
      console.error('Error in comment creation:', error);
      if (error.name === 'ValidationError') {
        return res.status(400).json({
          message: "Validation error",
          errors: error.errors
        });
      }
      throw error;
    }
  } catch (error) {
    console.error("Error in commentPost:", error);
    return res.status(500).json({
      message: "Error commenting on post",
      error: error.message
    });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const { postId, commentId } = req.params;
    const userId = req.userId;

    const comment = await Comment.findById(commentId);

    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    // Check authorization (comment author or post author can delete)
    const post = await Post.findById(postId);

    if (comment.author.toString() !== userId && (!post || post.author.toString() !== userId)) {
      return res.status(403).json({ message: "Not authorized to delete this comment" });
    }

    await Comment.findByIdAndDelete(commentId);

    // Remove from post's comments array
    if (post) {
      post.comments = post.comments.filter(c => c.toString() !== commentId);
      await post.save();
    }

    res.status(200).json({ message: "Comment deleted" });
  } catch (error) {
    console.error("Error deleting comment:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};