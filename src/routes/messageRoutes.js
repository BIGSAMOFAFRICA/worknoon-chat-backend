const router = require("express").Router();
const { sendMessage } = require("../controllers/messageController");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

router.post("/:conversationId", protect, upload.array("attachments", 5), sendMessage);

module.exports = router;
