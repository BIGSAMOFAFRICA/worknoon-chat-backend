const ApiError = require("../utils/apiError");
const User = require("../models/User");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");

exports.updateProfile = async (req, res, next) => {
  try {
    const updates = {
      name: req.body.name,
      avatar: req.body.avatar
    };

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true
    }).select("-password");

    res.json({ user });
  } catch (error) {
    next(error);
  }
};

exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    next(error);
  }
};

exports.updateRole = async (req, res, next) => {
  try {
    const roles = ["admin", "agent", "customer", "designer", "merchant"];
    if (!roles.includes(req.body.role)) throw new ApiError(400, "Invalid role");

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role: req.body.role },
      { new: true, runValidators: true }
    ).select("-password");

    res.json({ user });
  } catch (error) {
    next(error);
  }
};

exports.analytics = async (req, res, next) => {
  try {
    const [users, conversations, messages, onlineUsers] = await Promise.all([
      User.countDocuments(),
      Conversation.countDocuments(),
      Message.countDocuments(),
      User.countDocuments({ onlineStatus: true })
    ]);

    res.json({ users, conversations, messages, onlineUsers });
  } catch (error) {
    next(error);
  }
};
