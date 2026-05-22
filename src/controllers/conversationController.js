const ApiError = require("../utils/apiError");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");

exports.createConversation = async (req, res, next) => {
  try {
    const participantIds = [...new Set([req.user._id.toString(), ...(req.body.participants || [])])];
    if (participantIds.length < 2) throw new ApiError(400, "At least two participants are required");

    const conversation = await Conversation.create({ participants: participantIds });
    await conversation.populate("participants", "name email role avatar onlineStatus");

    res.status(201).json({ conversation });
  } catch (error) {
    next(error);
  }
};

exports.getConversations = async (req, res, next) => {
  try {
    const query = req.user.role === "admin" ? {} : { participants: req.user._id };
    const conversations = await Conversation.find(query)
      .populate("participants", "name email role avatar onlineStatus")
      .populate({
        path: "lastMessage",
        populate: { path: "sender", select: "name avatar role" }
      })
      .sort({ updatedAt: -1 });

    res.json({ conversations });
  } catch (error) {
    next(error);
  }
};

exports.getMessages = async (req, res, next) => {
  try {
    const query =
      req.user.role === "admin"
        ? { _id: req.params.id }
        : { _id: req.params.id, participants: req.user._id };
    const conversation = await Conversation.findOne(query);
    if (!conversation) throw new ApiError(404, "Conversation not found");

    const messages = await Message.find({ conversationId: req.params.id })
      .populate("sender", "name avatar role")
      .sort({ createdAt: 1 });

    res.json({ messages });
  } catch (error) {
    next(error);
  }
};

exports.markRead = async (req, res, next) => {
  try {
    await Conversation.findByIdAndUpdate(req.params.id, { $pull: { unreadBy: req.user._id } });
    await Message.updateMany(
      { conversationId: req.params.id, "readStatus.user": { $ne: req.user._id } },
      { $push: { readStatus: { user: req.user._id } } }
    );

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};
