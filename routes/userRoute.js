const express = require("express");
const controller = require("../controller/userController");

const router = express.Router();

router.post("/", controller.addUser);
router.get("/", controller.getAllUsers);
router.get("/:id", controller.getAUser);
router.patch("/:id", controller.updateUser);
router.delete("/:id", controller.deleteUser);

module.exports = router;
