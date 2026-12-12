const express = require("express");
const userController = require("../controller/userController");
const {
  authorizeRoles,
  ownProfileOrAdmin,
  protect
} = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, authorizeRoles("ADMIN"), userController.getAllUsers);
router.get("/:id", protect, ownProfileOrAdmin, userController.getUser);
router.patch("/:id", protect, ownProfileOrAdmin, userController.updateUser);
router.delete("/:id", protect, authorizeRoles("ADMIN"), userController.deleteUser);

module.exports = router;
