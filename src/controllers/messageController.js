const ApiError = require("../utils/apiError");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");

exports.sendMessage = async (req, res, next) => {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.conversationId,
      participants: req.user._id
    });
    if (!conversation) throw new ApiError(404, "Conversation not found");

    const attachments = (req.files || []).map((file) => ({
      url: `/${file.path.replace(/\\/g, "/")}`,
      name: file.originalname,
      type: file.mimetype,
      size: file.size
    }));

    if (!req.body.content && attachments.length === 0) {
      throw new ApiError(400, "Message content or attachment is required");
    }

    const message = await Message.create({
      sender: req.user._id,
      conversationId: conversation._id,
      content: req.body.content || "",
      attachments,
      readStatus: [{ user: req.user._id }]
    });

    conversation.lastMessage = message._id;
    conversation.unreadBy = conversation.participants.filter(
      (id) => id.toString() !== req.user._id.toString()
    );
    await conversation.save();
    await message.populate("sender", "name avatar role");

    req.app.get("io").to(conversation._id.toString()).emit("receive_message", message);
    res.status(201).json({ message });
  } catch (error) {
    next(error);
  }
};
