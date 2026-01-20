import User from "../models/user.model.js";
import Post from "../models/post.model.js";
import Comment from "../models/comment.model.js";
import Notification from "../models/notification.model.js";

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
      user: userId,
      content: content.trim(),
      images: validImages,
    });

    await newPost.save();
    await newPost.populate('user', 'username profileimg fullname');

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

    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('user', 'username profileimg fullname')
      .populate({
        path: 'comments',
        populate: { path: 'user', select: 'username profileimg fullname' }
      });

    const totalPosts = await Post.countDocuments();
    const totalPages = Math.ceil(totalPosts / limit);

    res.status(200).json({
      posts,
      pagination: {
        currentPage: page,
        totalPages,
        totalPosts,
        postsPerPage: limit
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
      .populate('user', 'username profileimg fullname')
      .populate({
        path: 'comments',
        populate: { path: 'user', select: 'username profileimg fullname' }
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
        const exists = await Notification.findOne({ from: userId, to: post.user, type: 'like', post: id });
        if (!exists) {
          await Notification.create({
            from: userId,
            to: post.user,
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
    const { id } = req.params;
    const { content } = req.body;
    const userId = req.userId;

    // Validate content
    if (!content || content.trim() === "") {
      return res.status(400).json({ message: "Comment content cannot be empty" });
    }

    // Find the post
    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    // Verify user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Create the comment
    const newComment = new Comment({
      user: userId,
      post: id,
      content: content.trim(),
    });

    await newComment.save();

    // Add comment to post
    post.comments.push(newComment._id);
    await post.save();

    // Create comment notification
    try {
      if (post.user.toString() !== userId) {
        const exists = await Notification.findOne({
          from: userId,
          to: post.user,
          type: 'comment',
          post: id
        });
        if (!exists) {
          await Notification.create({
            from: userId,
            to: post.user,
            type: 'comment',
            post: id
          });
        }
      }
    } catch (err) {
      console.error("Failed to create notification:", err);
    }

    // Populate and return the comment
    await newComment.populate('user', 'username profileimg fullname');

    res.status(201).json({
      message: "Comment added successfully",
      comment: newComment
    });
  } catch (error) {
    console.error("Error commenting on post:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};