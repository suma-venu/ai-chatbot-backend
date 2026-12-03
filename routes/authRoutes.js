
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  registerUser,
  loginUser,
  getSettings,
  updateSettings,
} = require("../controllers/authController");

router.post("/register", registerUser);
router.post("/login", loginUser);

router.get("/settings", protect, getSettings);
router.put("/settings", protect, updateSettings);

module.exports = router;
