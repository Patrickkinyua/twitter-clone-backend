import User from "../models/user.model.js";
import Notification from "../models/notification.model.js";
export const getUserProfile = async (req, res) => {
    const { username } = req.params;

    try {
        const user = await User.findOne({ username }).select('-password');
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
        console.error("Error fetching user profile:", error);
    }
}


export const followUnfollowUser = async (req, res) => {

    try {
        const { id } = req.params;
        const userToFollowUnfollow = await User.findById(id);
        const currentUser = await User.findById(req.userId);
        if (!userToFollowUnfollow || !currentUser) {
            return res.status(404).json({ message: "User not found" });
        }

        const isFollowing = currentUser.following.includes(id);

        if (isFollowing) {
            await currentUser.updateOne({ $pull: { following: id } });
            await userToFollowUnfollow.updateOne({ $pull: { followers: req.userId } });

            // remove follow notification if exists
            try {
                await Notification.deleteOne({ from: req.userId, to: id, type: 'follow' });
            } catch (err) {
                console.error('Failed to remove notification:', err);
            }

            return res.status(200).json({ message: "User unfollowed" });
        } else {
            await currentUser.updateOne({ $push: { following: id } });
            await userToFollowUnfollow.updateOne({ $push: { followers: req.userId } });

            // create follow notification (avoid duplicates)
            try {
                const exists = await Notification.findOne({ from: req.userId, to: id, type: 'follow' });
                if (!exists) {
                    await Notification.create({ from: req.userId, to: id, type: 'follow' });
                }
            } catch (err) {
                console.error('Failed to create notification:', err);
            }

            return res.status(200).json({ message: "User followed" });
        }

    } catch (error) {
        res.status(500).json({ message: error.message });
        console.error("Error following/unfollowing user:", error);
    }
}

export const updateUserProfile = async (req, res) => {
    try {
        const userId = req.userId;
        const updates = {};
        const allowed = ["fullname", "username", "email", "profileimg", "coverimg", "bio", "link"];
        
        // Validate and add allowed fields
        for (const key of allowed) {
            if (req.body[key] !== undefined) {
                // Basic validation
                if (typeof req.body[key] !== 'string') {
                    return res.status(400).json({ message: `Field '${key}' must be a string` });
                }
                if (req.body[key].trim().length === 0 && key !== 'bio' && key !== 'link') {
                    return res.status(400).json({ message: `Field '${key}' cannot be empty` });
                }
                updates[key] = req.body[key].trim();
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ message: "No valid fields to update" });
        }

        // Check if username is being changed and if it's unique
        if (updates.username) {
            const existingUser = await User.findOne({ username: updates.username, _id: { $ne: userId } });
            if (existingUser) {
                return res.status(400).json({ message: "Username already exists" });
            }
        }

        // Check if email is being changed and if it's unique
        if (updates.email) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(updates.email)) {
                return res.status(400).json({ message: "Invalid email format" });
            }
            const existingEmail = await User.findOne({ email: updates.email, _id: { $ne: userId } });
            if (existingEmail) {
                return res.status(400).json({ message: "Email already registered" });
            }
        }

        const updated = await User.findByIdAndUpdate(userId, { $set: updates }, { new: true }).select("-password");
        if (!updated) return res.status(404).json({ message: "User not found" });

        res.status(200).json({ message: "Profile updated", user: updated });
    } catch (error) {
        console.error("Error updating profile:", error);
        res.status(500).json({ message: "Server error" });
    }
}

export const getSuggestedUsers = async (req, res) => {
    try {
        const userId = req.userId;
        const currentUser = await User.findById(userId);
        
        if (!currentUser) {
            return res.status(404).json({ message: "User not found" });
        }
        
        const usersFollowedByCurrentUser = currentUser.following;

        const users = await User.aggregate([
            { $match: { _id: { $ne: currentUser._id, $nin: usersFollowedByCurrentUser } } },
            { $sample: { size: 5 } },
            { $project: { password: 0, email: 0 } }
        ]);

        res.status(200).json(users);
    }
    catch (error) {
        console.error("Error fetching suggested users:", error);
        res.status(500).json({ message: "Server error" });
    }
}