const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");

const onlineUsers = new Map();

const chatSocket = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("Authentication required"));

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (!user) return next(new Error("User not found"));

      socket.user = user;
      next();
    } catch (error) {
      next(new Error("Invalid socket token"));
    }
  });

  io.on("connection", async (socket) => {
    onlineUsers.set(socket.user._id.toString(), socket.id);
    await User.findByIdAndUpdate(socket.user._id, { onlineStatus: true });
    io.emit("online_users", Array.from(onlineUsers.keys()));

    socket.on("join_conversation", (conversationId) => {
      socket.join(conversationId);
    });

    socket.on("send_message", async ({ conversationId, content, attachments = [] }, callback) => {
      try {
        const conversation = await Conversation.findOne({
          _id: conversationId,
          participants: socket.user._id
        });
        if (!conversation) throw new Error("Conversation not found");

        const message = await Message.create({
          conversationId,
          content,
          attachments,
          sender: socket.user._id,
          readStatus: [{ user: socket.user._id }]
        });

        conversation.lastMessage = message._id;
        conversation.unreadBy = conversation.participants.filter(
          (id) => id.toString() !== socket.user._id.toString()
        );
        await conversation.save();
        await message.populate("sender", "name avatar role");

        io.to(conversationId).emit("receive_message", message);
        callback?.({ ok: true, message });
      } catch (error) {
        callback?.({ ok: false, message: error.message });
      }
    });

    socket.on("typing", ({ conversationId }) => {
      socket.to(conversationId).emit("typing", { conversationId, user: socket.user.name });
    });

    socket.on("stop_typing", ({ conversationId }) => {
      socket.to(conversationId).emit("stop_typing", { conversationId, userId: socket.user._id });
    });

    socket.on("disconnect", async () => {
      onlineUsers.delete(socket.user._id.toString());
      await User.findByIdAndUpdate(socket.user._id, { onlineStatus: false });
      io.emit("online_users", Array.from(onlineUsers.keys()));
    });
  });
};

module.exports = chatSocket;
