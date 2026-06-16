const CustomErrorHandler = require("../error/error");
const UserSchema = require("../schema/user.schema");
const sendEmail = require("../utils/email.sender");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const CarSchema = require("../schema/car.schema")
const BrandSchema = require("../schema/brand.schema")
const { access_token, refresh_token } = require("../utils/token-generate");

const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const foundedUser = await UserSchema.findOne({ email });
    if (foundedUser) {
      throw CustomErrorHandler.UnAuthorized("User already exists");
    }

    const randomCode = Array.from({ length: 6 }, () =>
      Math.floor(Math.random() * 9)
    ).join("");
    const dateNow = Date.now() + 120000;
    const hashPassword = await bcrypt.hash(password, 12);

    await sendEmail(email, randomCode);
    await UserSchema.create({
      username,
      email,
      password: hashPassword,
      otp: randomCode,
      otpTime: dateNow,
    });

    res.status(201).json({ message: "Registered" });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message });
  }
};

const verify = async (req, res) => {
  try {
    const { email, code } = req.body;

    const foundedUser = await UserSchema.findOne({ email });
    if (!foundedUser) {
      throw CustomErrorHandler.UnAuthorized("User not found");
    }
    if (foundedUser.otpTime < Date.now()) {
      throw CustomErrorHandler.UnAuthorized("Code expired");
    }
    if (foundedUser.otp !== code) {
      throw CustomErrorHandler.UnAuthorized("Wrong code");
    }

    const payload = {
      id: foundedUser._id,
      email: foundedUser.email,
      role: foundedUser.role,
    };

    const access = access_token(payload);
    const refresh = refresh_token(payload);

    res.cookie("accessToken", access, { httpOnly: true, maxAge: 60 * 1000 * 15 });
    res.cookie("refreshToken", refresh, { httpOnly: true, maxAge: 60 * 1000 * 60 * 24 * 7 });

    await UserSchema.findByIdAndUpdate(foundedUser._id, {
      otp: "",
      otpTime: 0,
    });

    res.status(200).json({ message: "Success" });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const foundedUser = await UserSchema.findOne({ email });
    if (!foundedUser) {
      throw CustomErrorHandler.UnAuthorized("User not found");
    }

    const decode = await bcrypt.compare(password, foundedUser.password);
    if (!decode) {
      throw CustomErrorHandler.UnAuthorized("Wrong password");
    }

    const randomCode = Array.from({ length: 6 }, () =>
      Math.floor(Math.random() * 9)
    ).join("");
    const dateNow = Date.now() + 120000;

    await sendEmail(email, randomCode);
    await UserSchema.findByIdAndUpdate(foundedUser._id, {
      otp: randomCode,
      otpTime: dateNow,
    });

    res.status(200).json({ message: "Please check your email" });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message });
  }
};

const logout = async (req, res) => {
  try {
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");

    res.status(200).json({ message: "ok" });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message });
  }
};


const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body
    if (!email) throw CustomErrorHandler.BadRequest("Email is required")

    const user = await UserSchema.findOne({ email })
    if (!user) throw CustomErrorHandler.NotFound("User not found")

    const randomCode = Array.from({ length: 6 }, () =>
      Math.floor(Math.random() * 9)
    ).join("")
    const otpTime = Date.now() + 120000

    await sendEmail(email, randomCode)
    await UserSchema.findByIdAndUpdate(user._id, {
      otp: randomCode,
      otpTime,
    })

    res.status(200).json({ message: "Check your email" })
  } catch (error) {
    next(error)
  }
}

const changePassword = async (req, res, next) => {
  try {
    const { email, code, newPassword } = req.body

    if (!email || !code || !newPassword) {
      throw CustomErrorHandler.BadRequest("All fields are required")
    }

    const user = await UserSchema.findOne({ email })
    if (!user) throw CustomErrorHandler.NotFound("User not found")

    if (user.otpTime < Date.now()) {
      throw CustomErrorHandler.UnAuthorized("Code expired")
    }
    if (user.otp !== code) {
      throw CustomErrorHandler.UnAuthorized("Wrong code")
    }
    if (newPassword.length < 8) {
      throw CustomErrorHandler.BadRequest("Password must be at least 8 characters")
    }

    const hashPassword = await bcrypt.hash(newPassword, 12)

    await UserSchema.findByIdAndUpdate(user._id, {
      password: hashPassword,
      otp: "",
      otpTime: 0,
    })

    res.status(200).json({ message: "Password changed successfully" })
  } catch (error) {
    next(error)
  }
}

const getProfile = async (req, res, next) => {
  try {
    const { id } = req.user;

    const user = await UserSchema.findById(id)
      .select("-password -otp -otpTime");

    if (!user) {
      throw CustomErrorHandler.NotFound("User not found");
    }

    let response = {
      user,
    };

    if (user.role === "admin") {
      const cars = await CarSchema.find({
        createdBy: user._id,
      });

      const brands = await BrandSchema.find({
        createdBy: user._id,
      });

      response.cars = cars;
      response.brands = brands;
    }

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

module.exports = { 
  register, 
  verify, 
  login, 
  logout,
  forgotPassword,
  changePassword,
  getProfile
}