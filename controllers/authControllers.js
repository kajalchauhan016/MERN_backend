const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");




exports.signup = async (req, res) => {
  try {
    const { username, email, password } = req.body;

  if (!username || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // const findemail = await User.findOne({ email });
    // const findusername = await User.findOne({ username });


        const userExist = await User.findOne({
      $or: [{ email }, { username }],
    });


    if (userExist) {
      return res.status(400).json({ error: "User already exists" });
    }
    const hashPassword = await bcrypt.hash(password, 10);

    const user = await User.create({ username, email, 
      password: hashPassword });
      
   return res.status(201).json({
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if ((!email && !username) || !password) {
      return res
        .status(400)
        .json({ error: "Email/Username and password required" });
    }

    const user = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (!user) return res.status(400).json("User Not Found");
    // password check
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json("Invalid password");

    // otp
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiresAt = Date.now() + 5 * 60 * 1000;

    await User.updateOne({ _id: user._id }, { otp, otpExpiresAt });

    // user.otp = otp;
    // user.otpExpiresAt = Date.now() + 5 * 60 * 1000;
    // await user.save();

    console.log("OTP:", otp);
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    return res.status(200).json({
      token,
      otp,
      user: {
        _id: user.id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ error: "Email and OTP are required" });
    }

    const user = await User.findOne({
      email,
      otp,
      otpExpiresAt: { $gt: Date.now() },
    });

    if (!user)
      return res.status(404).json({ message: "Invalid or expired OTP" });

    // if (user.otp !== otp) {
    //   return res.status(400).json({ message: "Invalid OTP" });
    // }
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    return res.status(200).json({
      message: "OTP Verified  ",
      token,
        user: {
        _id: user.id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

exports.forgetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        error: "Email, OTP and new password are required",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        error: "Password must be at least 6 characters",
      });
    }

    const user = await User.findOne({
      email,
      otp: String(otp),
      otpExpiresAt: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        error: "Invalid or expired OTP",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashedPassword;
    user.otp = null;
    user.otpExpiresAt = null;

    await user.save();

    return res.status(200).json({
      message: "Password reset successfully",
    });
  } catch (error) {
    console.error("Forget Password Error:", error);
    return res.status(500).json({
      error: "Internal server error",
    });
  }
};


