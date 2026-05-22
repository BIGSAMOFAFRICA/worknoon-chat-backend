const router = require("express").Router();
const { updateProfile, getUsers, updateRole, analytics } = require("../controllers/userController");
const { protect, allowRoles } = require("../middleware/authMiddleware");

router.use(protect);
router.patch("/profile", updateProfile);
router.get("/", allowRoles("admin"), getUsers);
router.patch("/:id/role", allowRoles("admin"), updateRole);
router.get("/admin/analytics", allowRoles("admin"), analytics);

module.exports = router;
