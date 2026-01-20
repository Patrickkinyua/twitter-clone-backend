import StudyGroup from '../../models/studyGroup.model.js';
import User from '../../models/user.model.js';

// Create a new study group
export const createStudyGroup = async (req, res) => {
  try {
    const { name, description, subject, maxMembers, isPublic, tags, meetingSchedule } = req.body;
    const adminId = req.userId;

    if (!name || !subject) {
      return res.status(400).json({ message: 'Name and subject are required' });
    }

    const admin = await User.findById(adminId);
    if (!admin) {
      return res.status(404).json({ message: 'User not found' });
    }

    const newGroup = new StudyGroup({
      name: name.trim(),
      description: description?.trim() || '',
      subject: subject.trim(),
      admin: adminId,
      maxMembers: maxMembers || 20,
      isPublic: isPublic !== undefined ? isPublic : true,
      tags: tags || [],
      meetingSchedule: meetingSchedule || {}
    });

    await newGroup.save();
    await newGroup.populate('admin', 'username fullname profileimg');

    res.status(201).json({
      message: 'Study group created successfully',
      group: newGroup
    });
  } catch (error) {
    console.error('Error creating study group:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get all study groups (public groups or groups user is member of)
export const getAllStudyGroups = async (req, res) => {
  try {
    const userId = req.userId;
    const { subject, search, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    // Build query: public groups OR groups user is member/admin of
    const query = {
      $or: [
        { isPublic: true },
        { members: userId },
        { admin: userId }
      ]
    };

    // Filter by subject if provided
    if (subject) {
      query.subject = new RegExp(subject, 'i');
    }

    // Search by name or description
    if (search) {
      query.$or = [
        ...(query.$or || []),
        { name: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') }
      ];
    }

    const groups = await StudyGroup.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('admin', 'username fullname profileimg')
      .populate('members', 'username fullname profileimg');

    const total = await StudyGroup.countDocuments(query);

    res.status(200).json({
      groups,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching study groups:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get a single study group by ID
export const getStudyGroupById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const group = await StudyGroup.findById(id)
      .populate('admin', 'username fullname profileimg email bio')
      .populate('members', 'username fullname profileimg');

    if (!group) {
      return res.status(404).json({ message: 'Study group not found' });
    }

    // Check if user can access (public or member/admin)
    const canAccess = group.isPublic || 
                      group.members.some(m => m._id.toString() === userId) ||
                      group.admin._id.toString() === userId;

    if (!canAccess) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if current user is a member
    const isMember = group.members.some(m => 
      (typeof m === 'string' ? m : m._id.toString()) === userId
    );
    const isAdmin = group.admin._id.toString() === userId;

    res.status(200).json({
      ...group.toObject(),
      isMember,
      isAdmin
    });
  } catch (error) {
    console.error('Error fetching study group:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Join a study group
export const joinStudyGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const group = await StudyGroup.findById(id);
    if (!group) {
      return res.status(404).json({ message: 'Study group not found' });
    }

    // Check if user is already a member
    if (group.members.includes(userId)) {
      return res.status(400).json({ message: 'You are already a member of this group' });
    }

    // Check if group is full
    if (group.members.length >= group.maxMembers) {
      return res.status(400).json({ message: 'Study group is full' });
    }

    // Check if group is public (unless user is admin)
    if (!group.isPublic && group.admin.toString() !== userId) {
      return res.status(403).json({ message: 'Cannot join private group' });
    }

    group.members.push(userId);
    await group.save();

    await group.populate('admin', 'username fullname profileimg');
    await group.populate('members', 'username fullname profileimg');

    res.status(200).json({
      message: 'Successfully joined study group',
      group
    });
  } catch (error) {
    console.error('Error joining study group:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Leave a study group
export const leaveStudyGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const group = await StudyGroup.findById(id);
    if (!group) {
      return res.status(404).json({ message: 'Study group not found' });
    }

    // Admin cannot leave (they can delete the group instead)
    if (group.admin.toString() === userId) {
      return res.status(400).json({ message: 'Admin cannot leave the group. Delete the group instead.' });
    }

    // Check if user is a member
    if (!group.members.includes(userId)) {
      return res.status(400).json({ message: 'You are not a member of this group' });
    }

    group.members = group.members.filter(member => member.toString() !== userId);
    await group.save();

    res.status(200).json({
      message: 'Successfully left study group',
      group
    });
  } catch (error) {
    console.error('Error leaving study group:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update study group (admin only)
export const updateStudyGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    const { name, description, subject, maxMembers, isPublic, tags, meetingSchedule } = req.body;

    const group = await StudyGroup.findById(id);
    if (!group) {
      return res.status(404).json({ message: 'Study group not found' });
    }

    // Check if user is admin
    if (group.admin.toString() !== userId) {
      return res.status(403).json({ message: 'Only admin can update the group' });
    }

    // Update allowed fields
    if (name) group.name = name.trim();
    if (description !== undefined) group.description = description.trim();
    if (subject) group.subject = subject.trim();
    if (maxMembers) group.maxMembers = maxMembers;
    if (isPublic !== undefined) group.isPublic = isPublic;
    if (tags) group.tags = tags;
    if (meetingSchedule) group.meetingSchedule = meetingSchedule;

    await group.save();
    await group.populate('admin', 'username fullname profileimg');
    await group.populate('members', 'username fullname profileimg');

    res.status(200).json({
      message: 'Study group updated successfully',
      group
    });
  } catch (error) {
    console.error('Error updating study group:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete study group (admin only)
export const deleteStudyGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const group = await StudyGroup.findById(id);
    if (!group) {
      return res.status(404).json({ message: 'Study group not found' });
    }

    // Check if user is admin
    if (group.admin.toString() !== userId) {
      return res.status(403).json({ message: 'Only admin can delete the group' });
    }

    await StudyGroup.findByIdAndDelete(id);

    res.status(200).json({
      message: 'Study group deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting study group:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get user's study groups
export const getUserStudyGroups = async (req, res) => {
  try {
    const userId = req.userId;

    const groups = await StudyGroup.find({
      $or: [
        { members: userId },
        { admin: userId }
      ]
    })
      .sort({ createdAt: -1 })
      .populate('admin', 'username fullname profileimg')
      .populate('members', 'username fullname profileimg');

    res.status(200).json({ groups });
  } catch (error) {
    console.error('Error fetching user study groups:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
