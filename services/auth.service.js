const httpStatus = require("http-status");
const userService = require("./user.service");
const ApiError = require("../utils/ApiError");
const { Admins } = require("../models");

const loginUserWithEmailAndPassword = async (email, password) => {
  const user = await userService.getUserByEmail(email);
console.log(user);

  if (!user || !await user.isPasswordMatch(password)) {
    throw new ApiError(httpStatus.UNAUTHORIZED, "Incorrect email or password");
  }
  return user;
};

const loginClientWithEmailAndPassword = async (email, password) => {
  const user = await userService.getClientByEmail(email);
  if (!user || !await user.isPasswordMatch(password)) {
    throw new ApiError(httpStatus.UNAUTHORIZED, "Incorrect email or password");
  }
  return user;
};

const loginVendorWithEmailAndPassword = async (email, password) => {
  const vendor = await userService.getVendorByEmail(email);
  if (!vendor || !await vendor.isPasswordMatch(password)) {
    throw new ApiError(httpStatus.UNAUTHORIZED, "Incorrect email or password");
  }
  return vendor;
};

const logoutUser = async (token) => {
  const user = await userService.getUserByToken(token);
  if (user) {
    user.remembertoken = '';
    await user.save();
  }
};

const logoutVendor = async (token) => {
  const vendor = await userService.getVendorByToken(token);
  if (vendor) {
    vendor.remembertoken = '';
    await vendor.save();
  }
};

const getAdminById = async (id) => {
  return Admins.findById(id)
    .select("-password -otp -otpExpires")
    .populate("role_id", "name")               // Role name
};

module.exports = {
  loginClientWithEmailAndPassword,
  loginVendorWithEmailAndPassword,
  loginUserWithEmailAndPassword,
  logoutUser,
  logoutVendor,
  getAdminById,
};