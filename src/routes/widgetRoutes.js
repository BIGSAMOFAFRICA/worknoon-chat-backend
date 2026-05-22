const router = require("express").Router();
const { createWidgetMessage } = require("../controllers/widgetController");

router.post("/messages", createWidgetMessage);

module.exports = router;
