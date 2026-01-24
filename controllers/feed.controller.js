import Post from "../models/post.model.js";
import User from "../models/user.model.js";

// Home feed: posts from users the current user follows + their own posts
export const getHomeFeed = async (req, res) => {
  try {
    const userId = req.userId;
    const page = Math.max(1, parseInt(req.query.page || '1'));
    const limit = Math.max(1, parseInt(req.query.limit || '10'));
    const skip = (page - 1) * limit;

    const currentUser = await User.findById(userId).select('following');
    if (!currentUser) return res.status(404).json({ message: 'User not found' });

    const authors = [userId, ...currentUser.following];

    const filter = { author: { $in: authors } };

    const posts = await Post.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('author', 'username fullname profileimg')
      .populate({ path: 'comments', populate: { path: 'author', select: 'username profileimg fullname' } });

    const total = await Post.countDocuments(filter);

    res.status(200).json({ results: posts, pagination: { page, limit, total } });
  } catch (error) {
    console.error('Error building home feed:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// User timeline: posts by a specific user (by username)
export const getUserTimeline = async (req, res) => {
  try {
    const { username } = req.params;
    const page = Math.max(1, parseInt(req.query.page || '1'));
    const limit = Math.max(1, parseInt(req.query.limit || '10'));
    const skip = (page - 1) * limit;

    const user = await User.findOne({ username }).select('_id username fullname profileimg');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const filter = { author: user._id };

    const posts = await Post.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('author', 'username fullname profileimg')
      .populate({ path: 'comments', populate: { path: 'author', select: 'username profileimg fullname' } });

    const total = await Post.countDocuments(filter);

    res.status(200).json({ user: { username: user.username, fullname: user.fullname, profileimg: user.profileimg }, results: posts, pagination: { page, limit, total } });
  } catch (error) {
    console.error('Error fetching user timeline:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export default { getHomeFeed, getUserTimeline };
