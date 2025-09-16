const User = require("../models/User");
const Role = require("../models/Role");
const bcrypt = require("bcryptjs");

const getAllUsers = async (req, res) => {
  try {
    const {
      page = 0,
      size = 10,
      sortBy = "createdAt",
      sortDirection = "desc"
    } = req.query;

    const pageNum = parseInt(page);
    const pageSize = parseInt(size);
    const sortDir = sortDirection === "asc" ? 1 : -1;

    const sortOptions = {};
    sortOptions[sortBy] = sortDir;

    const totalElements = await User.countDocuments();
    const totalPages = Math.ceil(totalElements / pageSize);

    const users = await User.find()
      .populate("role")
      .sort(sortOptions)
      .skip(pageNum * pageSize)
      .limit(pageSize)
      .select("-password");

    const content = users.map(user => ({
      userId: user._id,
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: user.fullName,
      phone: user.phone,
      address: user.address,
      role: user.role?.name || "Unknown",
      isActive: user.isActive,
      emailVerified: user.emailVerified,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt,
    }));

    res.json({
      code: 200,
      message: "Users retrieved successfully",
      data: {
        content,
        totalElements,
        totalPages,
        currentPage: pageNum,
        size: pageSize,
      },
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({
      code: 500,
      message: "Error retrieving users: " + error.message,
      data: null,
    });
  }
};

const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id).populate("role").select("-password");

    if (!user) {
      return res.status(404).json({
        code: 404,
        message: "User not found",
        data: null,
      });
    }

    const userData = {
      userId: user._id,
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: user.fullName,
      phone: user.phone,
      address: user.address,
      role: user.role?.name || "Unknown",
      isActive: user.isActive,
      emailVerified: user.emailVerified,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt,
    };

    res.json({
      code: 200,
      message: "User retrieved successfully",
      data: userData,
    });
  } catch (error) {
    console.error("Error fetching user by ID:", error);
    res.status(500).json({
      code: 500,
      message: "Error retrieving user: " + error.message,
      data: null,
    });
  }
};

const createUser = async (req, res) => {
  try {
    const { username, email, password, firstName, lastName, phone, address, role } = req.body;

    // Validate required fields
    if (!username || !email || !password || !firstName || !lastName) {
      return res.status(400).json({
        code: 400,
        message: "Required fields: username, email, password, firstName, lastName",
        data: null,
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [
        { username: username.toLowerCase() },
        { email: email.toLowerCase() },
      ],
    });

    if (existingUser) {
      const field = existingUser.username === username.toLowerCase() ? "username" : "email";
      return res.status(409).json({
        code: 409,
        message: `A user with this ${field} already exists`,
        data: null,
      });
    }

    // Get customer role as default
    let userRole = await Role.findOne({ name: "CUSTOMER" });
    if (!userRole) {
      userRole = await Role.findOne(); // Get any role if CUSTOMER doesn't exist
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = new User({
      username: username.toLowerCase().trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: phone ? phone.trim() : null,
      address: address || {},
      role: userRole._id,
      isActive: true,
      emailVerified: false,
    });

    const savedUser = await newUser.save();
    await savedUser.populate("role");

    const userData = {
      userId: savedUser._id,
      username: savedUser.username,
      email: savedUser.email,
      firstName: savedUser.firstName,
      lastName: savedUser.lastName,
      fullName: savedUser.fullName,
      phone: savedUser.phone,
      address: savedUser.address,
      role: savedUser.role?.name || "Unknown",
      isActive: savedUser.isActive,
      emailVerified: savedUser.emailVerified,
      createdAt: savedUser.createdAt,
    };

    res.status(201).json({
      code: 201,
      message: "User created successfully",
      data: userData,
    });
  } catch (error) {
    console.error("Error creating user:", error);
    res.status(500).json({
      code: 500,
      message: "Error creating user: " + error.message,
      data: null,
    });
  }
};

const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Remove sensitive fields that shouldn't be updated directly
    delete updateData.password;
    delete updateData.username;
    delete updateData.email;

    const user = await User.findByIdAndUpdate(
      id,
      { ...updateData, updatedAt: new Date() },
      { new: true, runValidators: true }
    ).populate("role").select("-password");

    if (!user) {
      return res.status(404).json({
        code: 404,
        message: "User not found",
        data: null,
      });
    }

    const userData = {
      userId: user._id,
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: user.fullName,
      phone: user.phone,
      address: user.address,
      role: user.role?.name || "Unknown",
      isActive: user.isActive,
      emailVerified: user.emailVerified,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt,
    };

    res.json({
      code: 200,
      message: "User updated successfully",
      data: userData,
    });
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({
      code: 500,
      message: "Error updating user: " + error.message,
      data: null,
    });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByIdAndDelete(id);

    if (!user) {
      return res.status(404).json({
        code: 404,
        message: "User not found",
        data: null,
      });
    }

    res.json({
      code: 200,
      message: "User deleted successfully",
      data: null,
    });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({
      code: 500,
      message: "Error deleting user: " + error.message,
      data: null,
    });
  }
};

const getCurrentUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).populate("role").select("-password");

    if (!user) {
      return res.status(404).json({
        code: 404,
        message: "User not found",
        data: null,
      });
    }

    const userData = {
      userId: user._id,
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: user.fullName,
      phone: user.phone,
      address: user.address,
      role: user.role?.name || "Unknown",
      isActive: user.isActive,
      emailVerified: user.emailVerified,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt,
    };

    res.json({
      code: 200,
      message: "Profile retrieved successfully",
      data: userData,
    });
  } catch (error) {
    console.error("Error fetching current user profile:", error);
    res.status(500).json({
      code: 500,
      message: "Error retrieving profile: " + error.message,
      data: null,
    });
  }
};

const updateCurrentUserProfile = async (req, res) => {
  try {
    const { firstName, lastName, phone, address, dateOfBirth } = req.body;

    const user = await User.findById(req.user.userId).populate("role");

    if (!user) {
      return res.status(404).json({
        code: 404,
        message: "User not found",
        data: null,
      });
    }

    // Update allowed fields
    if (firstName) user.firstName = firstName.trim();
    if (lastName) user.lastName = lastName.trim();
    if (phone) user.phone = phone.trim();
    if (address) user.address = { ...user.address, ...address };
    if (dateOfBirth) user.dateOfBirth = new Date(dateOfBirth);

    await user.save();

    const userData = {
      userId: user._id,
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: user.fullName,
      phone: user.phone,
      address: user.address,
      role: user.role?.name || "Unknown",
      isActive: user.isActive,
      emailVerified: user.emailVerified,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt,
    };

    res.json({
      code: 200,
      message: "Profile updated successfully",
      data: userData,
    });
  } catch (error) {
    console.error("Error updating current user profile:", error);
    res.status(500).json({
      code: 500,
      message: "Error updating profile: " + error.message,
      data: null,
    });
  }
};

const changeCurrentUserPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        code: 400,
        message: "Current password and new password are required",
        data: null,
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        code: 400,
        message: "New password must be at least 6 characters long",
        data: null,
      });
    }

    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        code: 404,
        message: "User not found",
        data: null,
      });
    }

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);

    if (!isCurrentPasswordValid) {
      return res.status(401).json({
        code: 401,
        message: "Current password is incorrect",
        data: null,
      });
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    user.password = hashedNewPassword;
    await user.save();

    res.json({
      code: 200,
      message: "Password changed successfully",
      data: {
        message: "Your password has been updated successfully",
      },
    });
  } catch (error) {
    console.error("Error changing current user password:", error);
    res.status(500).json({
      code: 500,
      message: "Error changing password: " + error.message,
      data: null,
    });
  }
};

// Export all functions
module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getCurrentUserProfile,
  updateCurrentUserProfile,
  changeCurrentUserPassword,
};
