const { Admins, Vendors, Clients } = require("../models");
const httpStatus = require("http-status");
const ApiError = require("../utils/ApiError");
const bcrypt = require("bcryptjs");

const createUser = async (userBody) => {
  if (await Admins.isEmailTaken(userBody.email)) {
    throw new ApiError(httpStatus.OK, "Email already taken");
  } else {
    const hashedPassword = await bcrypt.hash(userBody.password, 10);
    const newUser = await Admins.create({
      ...userBody,
      password: hashedPassword,
    });
    console.log("newUser", newUser);
    return newUser;
  }
}

const createClient = async (userBody) => {
  if (await Clients.isEmailTaken(userBody.email)) {
    throw new ApiError(httpStatus.OK, "Email already taken");
  } else {
    const hashedPassword = await bcrypt.hash(userBody.password, 10);
    const newUser = await Clients.create({
      ...userBody,
      password: hashedPassword,
    });
    console.log("newUser", newUser);
    return newUser;
  }
}

const getUserByEmail = async (email) => {
  return await Admins.findOne({ email: email });
}

const getVendorByEmail = async (email) => {
  return await Vendors.findOne({ email: email });
}
const deleteClient = async (id) => {
  const newUser = await Admins.findByIdAndDelete(id);
  return { message: "Employee deleted Successfully", success: true };
};

const getClientByEmail = async (email) => {
  return await Clients.findOne({ email: email });
}

const getUserByToken = async (remembertoken) => {
  return await Admins.findOne({ remembertoken: remembertoken });
}

const getVendorByToken = async (remembertoken) => {
  return await Admins.findOne({ remembertoken: remembertoken });
}

const getClientByToken = async (remembertoken) => {
  return await Clients.findOne({ remembertoken: remembertoken });
}

// Update Employee (Admin) with new fields
const updateEmployee = async (id, data) => {

  // Update employee and return
  const User = await Admins.findByIdAndUpdate(id, data, {
    new: true,
  });

  return { message: "Employee Updated Successfully", success: true, User };
};

const findEmployeeById = async (id) => {
  const User = await Admins.findById(id)
    .populate("role_id", "name")
  if (!User) return { message: "User not found", success: false };

  return {
    message: "Employee Fetched Successfully",
    success: true,
    User,
  };
};


const getAdmins = async () => {
  try {
    const admin = await Admins.find()
      .populate("role_id")

    return admin;
  } catch (error) {
    console.error("Error getting admin :", error);
    throw error;
  }
};


const updateEmployeeService = async (
  employeeId,
  updateData,
  file,            // image file (optional)
  currentPassword, // required
  newPassword      // optional
) => {
  // 🔎 1️⃣ Find employee
  const employee = await Admins.findById(employeeId);
  if (!employee) {
    throw new ApiError(httpStatus.NOT_FOUND, "Employee not found");
  }

  // 🔐 2️⃣ Verify current password
  const isMatch = await bcrypt.compare(currentPassword, employee.password);
  if (!isMatch) {
    throw new ApiError(httpStatus.UNAUTHORIZED, "Current password is incorrect");
  }

  // 🔑 3️⃣ Update password (optional)
  if (newPassword) {
    employee.password = await bcrypt.hash(newPassword, 10);
  }

  // 🧾 4️⃣ Update allowed profile fields ONLY
  const allowedFields = [
    "firstName",
    "lastName",
    "phone",
    "personalEmail",
    "address",
  ];

  allowedFields.forEach((field) => {
    if (updateData[field] !== undefined) {
      employee[field] = updateData[field];
    }
  });

  // 🖼 5️⃣ Update image (optional)
  if (file) {
    employee.image = file.filename; // or file.path depending on upload config
  }

  // 🕒 6️⃣ Save changes
  employee.updated_at = new Date();
  await employee.save();

  // 🧼 7️⃣ Remove sensitive fields before return
  const safeEmployee = employee.toObject();
  delete safeEmployee.password;
  delete safeEmployee.otp;
  delete safeEmployee.otpExpires;

  // ✅ 8️⃣ RETURN CLEAN RESPONSE
  return {
    success: true,
    message: "Employee profile updated successfully",
    user: safeEmployee,
  };
};

module.exports = {
  createUser,
  getUserByEmail,
  updateEmployee,
  findEmployeeById,
  getUserByToken,
  getAdmins,
  getVendorByEmail,
  getVendorByToken,
  createClient,
  getClientByEmail,
  getClientByToken,
  deleteClient,
  updateEmployeeService,
};