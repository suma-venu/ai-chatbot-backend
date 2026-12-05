
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const { isAdminEmail } = require("./adminController");
const generateToken = (user) =>
  jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "7d" });

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    res.status(201).json({
      message: "Registration successful",
      token: generateToken(user),
      user: { id: user._id, name: user.name, email: user.email, isAdmin: isAdminEmail(user.email) },
    });
  } catch (error) {
    res.status(500).json({ message: "Registration failed" });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.json({
      message: "Login successful",
      token: generateToken(user),
      user: { id: user._id, name: user.name, email: user.email, isAdmin: isAdminEmail(user.email) },
    });
  } catch (error) {
    res.status(500).json({ message: "Login failed" });
  }
};



const getSettings = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("settings");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user.settings);
  } catch (error) {
    res.status(500).json({ message: "Could not load settings" });
  }
};

const updateSettings = async (req, res) => {
  try {
    const { chatbotName, theme } = req.body;

    if (
      chatbotName !== undefined &&
      (typeof chatbotName !== "string" ||
        chatbotName.trim().length < 1 ||
        chatbotName.trim().length > 40)
    ) {
      return res.status(400).json({ message: "Invalid chatbot name" });
    }

    if (theme !== undefined && !["dark", "light"].includes(theme)) {
      return res.status(400).json({ message: "Invalid theme" });
    }

    const updates = {};

    if (chatbotName !== undefined) {
      updates["settings.chatbotName"] = chatbotName.trim();
    }

    if (theme !== undefined) {
      updates["settings.theme"] = theme;
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: updates },
      { new: true, runValidators: true }
    ).select("settings");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user.settings);
  } catch (error) {
    res.status(500).json({ message: "Could not update settings" });
  }
};


module.exports = {
  registerUser,
  loginUser,
  getSettings,
  updateSettings,
};
