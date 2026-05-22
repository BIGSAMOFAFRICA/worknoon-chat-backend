const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const User = require("../models/User");

exports.createWidgetMessage = async (req, res, next) => {
  try {
    const { name = "Website Visitor", email, message, productId } = req.body;
    if (!message) return res.status(400).json({ message: "Message is required" });

    let visitor = await User.findOne({ email });
    if (!visitor) {
      visitor = await User.create({
        name,
        email: email || `visitor-${Date.now()}@worknoon.local`,
        password: `Widget-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        role: "customer"
      });
    }

    const assignee = await User.findOne({ role: { $in: ["agent", "admin"] } }).sort({ onlineStatus: -1 });
    const participants = assignee ? [visitor._id, assignee._id] : [visitor._id];

    let conversation = await Conversation.findOne({ participants: visitor._id }).sort({ updatedAt: -1 });
    if (!conversation || conversation.participants.length < 2) {
      conversation = await Conversation.create({ participants });
    }

    const content = productId ? `${message}\n\nWooCommerce product ID: ${productId}` : message;
    const chatMessage = await Message.create({
      conversationId: conversation._id,
      sender: visitor._id,
      content,
      readStatus: [{ user: visitor._id }]
    });

    conversation.lastMessage = chatMessage._id;
    conversation.unreadBy = conversation.participants.filter(
      (id) => id.toString() !== visitor._id.toString()
    );
    await conversation.save();
    await chatMessage.populate("sender", "name avatar role");

    req.app.get("io").to(conversation._id.toString()).emit("receive_message", chatMessage);
    res.status(201).json({ conversationId: conversation._id, messageId: chatMessage._id });
  } catch (error) {
    next(error);
  }
};
