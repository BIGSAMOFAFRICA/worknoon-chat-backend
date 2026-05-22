const router = require("express").Router();
const {
  createConversation,
  getConversations,
  getMessages,
  markRead
} = require("../controllers/conversationController");
const { protect } = require("../middleware/authMiddleware");

router.use(protect);
router.route("/").get(getConversations).post(createConversation);
router.get("/:id/messages", getMessages);
router.patch("/:id/read", markRead);

module.exports = router;
