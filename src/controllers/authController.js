const ApiError = require("../utils/apiError");
const User = require("../models/User");
const { signToken } = require("../utils/auth");

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  onlineStatus: user.onlineStatus
});

exports.signup = async (req, res, next) => {
  try {
    const { name, email, password, role = "customer" } = req.body;
    const exists = await User.findOne({ email });
    if (exists) throw new ApiError(409, "Email is already registered");

    const user = await User.create({ name, email, password, role });
    res.status(201).json({ token: signToken(user), user: sanitizeUser(user) });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      throw new ApiError(401, "Invalid email or password");
    }

    res.json({ token: signToken(user), user: sanitizeUser(user) });
  } catch (error) {
    next(error);
  }
};

exports.me = (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
};
