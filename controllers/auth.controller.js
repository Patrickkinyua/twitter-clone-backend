import User from "../models/user.model.js"; 
import bcrypt from "bcryptjs";
import { generateTokenAndSetCookie } from "../lib/utils/genarateToken.js";


export const signup = async (req, res) => {
  const {fullname ,username ,email,password } = req.body;
  if (!fullname || !username || !email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  // Trim whitespace
  const trimmedFullname = fullname.trim();
  const trimmedUsername = username.trim();
  const trimmedEmail = email.trim();
  
  if (!trimmedFullname || !trimmedUsername || !trimmedEmail || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmedEmail)) {
    return res.status(400).json({ message: "Invalid email format" });
  }

  try {
    const existingUser = await User.findOne({ username: trimmedUsername });

    if (existingUser) {
      return res.status(400).json({ message: "Username already exists" });
    }

    const existingEmail = await User.findOne({ email: trimmedEmail });
    if (existingEmail) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      fullname: trimmedFullname,
      username: trimmedUsername,
      email: trimmedEmail,
      password: hashedPassword
    });

    
    if (newUser) {
      generateTokenAndSetCookie(newUser._id, res);
      await newUser.save();
      return res.status(201).json({
        message: "User registered successfully",
        _id: newUser._id,
        username: newUser.username,
        fullname: newUser.fullname,
        email: newUser.email,
        followers: newUser.followers,
        following: newUser.following,
        profileimg: newUser.profileimg,
        coverimg: newUser.coverimg
      });
    }
  } catch (error) {
    console.error("Error during signup:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const login = async (req, res) => {
  try {
    const { username, email, password } = req.body || {};
    if ((!username && !email) || !password) {
      return res.status(400).json({ message: "Username (or email) and password are required" });
    }

    // Build query object - only include non-empty values
    const query = [];
    if (username && username.trim()) query.push({ username: username.trim() });
    if (email && email.trim()) query.push({ email: email.trim() });
    
    if (query.length === 0) {
      return res.status(400).json({ message: "Username or email is required" });
    }

    const user = await User.findOne({ $or: query });
    if (!user) {
      return res.status(400).json({ message: "Invalid username/email or password" });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      return res.status(400).json({ message: "Invalid username/email or password" });
    }

    generateTokenAndSetCookie(user._id, res);
    res.status(200).json({
      message: "Login successful",
      _id: user._id,
      username: user.username,
      fullname: user.fullname,
      email: user.email,
      followers: user.followers,
      following: user.following,
      profileimg: user.profileimg,
      coverimg: user.coverimg,
    });
  } catch (error) {
    console.error("Error during login:", error);
    return res.status(500).json({ message: "Server error" });
  }
}

export const logout = (req, res) => {
  try {
    res.cookie("jwt", "", {maxAge: 1 });
    res.status(200).json({ message: "Logout successful" }); 
  }
  catch (error) {
    console.error("Error during logout:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getMe = async (req, res) => {
  try{
    const user = await User.findById(req.userId).select("-password");
    if(!user){
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json(user);
  }catch (error) {
    console.error("Error fetching user:", error);
    return res.status(500).json({ message: "Server error" });
  }
}