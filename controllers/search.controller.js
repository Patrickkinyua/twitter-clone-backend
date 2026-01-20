import User from "../models/user.model.js";
import Post from "../models/post.model.js";

export const searchUsers = async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    if (!q) return res.status(400).json({ message: 'Query parameter q is required' });

    const page = Math.max(1, parseInt(req.query.page || '1'));
    const limit = Math.max(1, parseInt(req.query.limit || '10'));
    const skip = (page - 1) * limit;

    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

    const users = await User.find({
      $or: [
        { username: regex },
        { fullname: regex }
      ]
    })
      .select('-password -email')
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments({ $or: [{ username: regex }, { fullname: regex }] });

    res.status(200).json({ results: users, pagination: { page, limit, total } });
  } catch (error) {
    console.error('Error searching users:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const searchPosts = async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    if (!q) return res.status(400).json({ message: 'Query parameter q is required' });

    const page = Math.max(1, parseInt(req.query.page || '1'));
    const limit = Math.max(1, parseInt(req.query.limit || '10'));
    const skip = (page - 1) * limit;

    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

    const posts = await Post.find({ content: regex })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'username fullname profileimg')
      .populate({ path: 'comments', populate: { path: 'user', select: 'username profileimg fullname' } });

    const total = await Post.countDocuments({ content: regex });

    res.status(200).json({ results: posts, pagination: { page, limit, total } });
  } catch (error) {
    console.error('Error searching posts:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export default { searchUsers, searchPosts };
