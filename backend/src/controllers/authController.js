const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Role = require("../models/Role");

// JWT Configuration
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "24h";
const BCRYPT_SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 10;

// Helper function to generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    {
      userId: user._id,
      username: user.username,
      role: user.role.name,
      email: user.email,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
};

// Helper function to format user response (remove sensitive data)
const formatUserResponse = (user) => {
  return {
    userId: user._id,
    username: user.username,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    fullName: user.fullName,
    role: {
      name: user.role.name,
    },
    isActive: user.isActive,
    phone: user.phone,
    address: user.address,
    emailVerified: user.emailVerified,
    lastLogin: user.lastLogin,
    createdAt: user.createdAt,
  };
};

// Initialize roles and users (equivalent to @PostConstruct)
const initializeRolesAndUsers = async (req, res) => {
  try {
    console.log("Starting initialization of roles and users...");

    // Check if roles already exist
    let customerRole = await Role.findOne({ name: "CUSTOMER" });
    let adminRole = await Role.findOne({ name: "ADMIN" });

    // Create roles if they don't exist
    if (!customerRole) {
      customerRole = new Role({
        name: "CUSTOMER",
        description: "Customer role for regular users",
      });
      await customerRole.save();
      console.log("✓ Customer role created");
    } else {
      console.log("✓ Customer role already exists");
    }

    if (!adminRole) {
      adminRole = new Role({
        name: "ADMIN",
        description: "Admin role for system administrators",
      });
      await adminRole.save();
      console.log("✓ Admin role created");
    } else {
      console.log("✓ Admin role already exists");
    }

    // Check if admin user already exists
    let adminUser = await User.findOne({ username: "admin" });
    if (!adminUser) {
      const hashedPassword = await bcrypt.hash("admin123", BCRYPT_SALT_ROUNDS);

      adminUser = new User({
        username: "admin",
        email: "admin@pharmacy.com",
        password: hashedPassword,
        firstName: "System",
        lastName: "Administrator",
        role: adminRole._id,
        isActive: true,
        emailVerified: true,
      });
      await adminUser.save();
      console.log("✓ Admin user created (username: admin, password: admin123)");
    } else {
      console.log("✓ Admin user already exists");
    }

    // Check if default customer exists
    let customerUser = await User.findOne({ username: "customer" });
    if (!customerUser) {
      const hashedPassword = await bcrypt.hash(
        "customer123",
        BCRYPT_SALT_ROUNDS
      );

      customerUser = new User({
        username: "customer",
        email: "customer@pharmacy.com",
        password: hashedPassword,
        firstName: "Default",
        lastName: "Customer",
        role: customerRole._id,
        isActive: true,
        emailVerified: true,
      });
      await customerUser.save();
      console.log(
        "✓ Default customer created (username: customer, password: customer123)"
      );
    } else {
      console.log("✓ Default customer already exists");
    }

    res.json({
      code: 200,
      message: "Initialization completed successfully",
      data: {
        message: "Roles and users initialized",
        defaultAccounts: {
          admin: { username: "admin", password: "admin123" },
          customer: { username: "customer", password: "customer123" },
        },
      },
    });
  } catch (error) {
    console.error("Initialization error:", error);
    res.status(500).json({
      code: 500,
      message: "Error during initialization: " + error.message,
      data: null,
    });
  }
};

// Authentication/Login
const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      return res.status(400).json({
        code: 400,
        message: "Username and password are required",
        data: null,
      });
    }

    console.log("Login attempt for:", username);

    // Find user by username or email
    const user = await User.findOne({
      $or: [
        { username: username.toLowerCase() },
        { email: username.toLowerCase() },
      ],
    }).populate("role");

    if (!user) {
      return res.status(401).json({
        code: 401,
        message: "Invalid username or password",
        data: null,
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({
        code: 401,
        message: "Account has been deactivated. Please contact support.",
        data: null,
      });
    }

    // Check if account is locked
    if (user.isLocked) {
      return res.status(423).json({
        code: 423,
        message:
          "Account is temporarily locked due to multiple failed login attempts",
        data: null,
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      // Increment login attempts
      user.loginAttempts += 1;

      // Lock account after 5 failed attempts for 30 minutes
      if (user.loginAttempts >= 5) {
        user.lockUntil = Date.now() + 30 * 60 * 1000; // 30 minutes
      }

      await user.save();

      return res.status(401).json({
        code: 401,
        message: "Invalid username or password",
        data: null,
      });
    }

    // Reset login attempts on successful login
    user.loginAttempts = 0;
    user.lockUntil = undefined;
    user.lastLogin = new Date();
    await user.save();

    // Generate JWT token
    const token = generateToken(user);

    // Prepare response
    const loginResponse = {
      token: token,
      user: formatUserResponse(user),
      expiresIn: JWT_EXPIRES_IN,
      message: "Login successful",
    };

    console.log("✓ Login successful for:", username);

    res.json({
      code: 200,
      message: "Authentication successful",
      data: loginResponse,
    });
  } catch (error) {
    console.error("Authentication error:", error);
    res.status(500).json({
      code: 500,
      message: "Authentication failed: " + error.message,
      data: null,
    });
  }
};

// Register new user
const register = async (req, res) => {
  try {
    const { username, email, password, firstName, lastName, phone, address } =
      req.body;

    console.log("=== REGISTER ENDPOINT DEBUG ===");
    console.log("Received request body:", {
      username,
      email,
      firstName,
      lastName,
      phone,
    });
    console.log("===============================");

    // Validate required fields
    if (!username || !email || !password || !firstName || !lastName) {
      return res.status(400).json({
        code: 400,
        message:
          "Required fields: username, email, password, firstName, lastName",
        data: null,
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        code: 400,
        message: "Please provide a valid email address",
        data: null,
      });
    }

    // Validate password strength
    if (password.length < 6) {
      return res.status(400).json({
        code: 400,
        message: "Password must be at least 6 characters long",
        data: null,
      });
    }

    // Validate username format
    if (username.length < 3) {
      return res.status(400).json({
        code: 400,
        message: "Username must be at least 3 characters long",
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
      const field =
        existingUser.username === username.toLowerCase() ? "username" : "email";
      return res.status(409).json({
        code: 409,
        message: `A user with this ${field} already exists`,
        data: null,
      });
    }

    // Get customer role (default role for registration)
    const customerRole = await Role.findOne({ name: "CUSTOMER" });
    if (!customerRole) {
      return res.status(500).json({
        code: 500,
        message:
          "System error: Customer role not found. Please contact support.",
        data: null,
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

    // Create new user
    const newUser = new User({
      username: username.toLowerCase().trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: phone ? phone.trim() : null,
      address: address || {},
      role: customerRole._id,
      isActive: true,
      emailVerified: false,
      createdAt: new Date(),
    });

    // Save user to database
    const savedUser = await newUser.save();
    await savedUser.populate("role");

    console.log("✓ User registered successfully:", savedUser.username);

    // Generate token for immediate login after registration
    const token = generateToken(savedUser);

    res.status(201).json({
      code: 201,
      message: "User registered successfully",
      data: {
        message: `Welcome ${savedUser.firstName}! Your account has been created successfully.`,
        user: formatUserResponse(savedUser),
        token: token,
        expiresIn: JWT_EXPIRES_IN,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);

    // Handle MongoDB duplicate key error
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(409).json({
        code: 409,
        message: `A user with this ${field} already exists`,
        data: null,
      });
    }

    res.status(500).json({
      code: 500,
      message: "Registration failed: " + error.message,
      data: null,
    });
  }
};

// Logout
const logout = async (req, res) => {
  try {
    // In a stateless JWT setup, logout is typically handled client-side
    // Here you could implement token blacklisting if needed

    res.json({
      code: 200,
      message: "Logged out successfully",
      data: {
        message: "Please remove the authentication token from your client",
        action: "clear_token",
      },
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: "Logout failed: " + error.message,
      data: null,
    });
  }
};

// Verify JWT token
const verifyToken = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        code: 400,
        message: "Token is required",
        data: null,
      });
    }

    // Verify JWT token
    const decoded = jwt.verify(token, JWT_SECRET);

    // Get user details
    const user = await User.findById(decoded.userId).populate("role");

    if (!user || !user.isActive) {
      return res.status(401).json({
        code: 401,
        message: "Invalid token or inactive user",
        data: null,
      });
    }

    res.json({
      code: 200,
      message: "Token is valid",
      data: {
        valid: true,
        user: formatUserResponse(user),
        expiresAt: new Date(decoded.exp * 1000),
      },
    });
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        code: 401,
        message: "Invalid token format",
        data: null,
      });
    }

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        code: 401,
        message: "Token has expired",
        data: null,
      });
    }

    res.status(500).json({
      code: 500,
      message: "Token verification failed: " + error.message,
      data: null,
    });
  }
};

// Refresh token
const refreshToken = async (req, res) => {
  try {
    // Get user from middleware (authenticated user)
    const user = await User.findById(req.user.userId).populate("role");

    if (!user || !user.isActive) {
      return res.status(401).json({
        code: 401,
        message: "User not found or inactive",
        data: null,
      });
    }

    // Generate new token
    const newToken = generateToken(user);

    res.json({
      code: 200,
      message: "Token refreshed successfully",
      data: {
        token: newToken,
        expiresIn: JWT_EXPIRES_IN,
        user: formatUserResponse(user),
      },
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: "Token refresh failed: " + error.message,
      data: null,
    });
  }
};

// Get user profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).populate("role");

    if (!user) {
      return res.status(404).json({
        code: 404,
        message: "User not found",
        data: null,
      });
    }

    res.json({
      code: 200,
      message: "Profile retrieved successfully",
      data: formatUserResponse(user),
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: "Failed to retrieve profile: " + error.message,
      data: null,
    });
  }
};

// Update user profile
const updateProfile = async (req, res) => {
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

    res.json({
      code: 200,
      message: "Profile updated successfully",
      data: formatUserResponse(user),
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: "Failed to update profile: " + error.message,
      data: null,
    });
  }
};

// Change password
const changePassword = async (req, res) => {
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
    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isCurrentPasswordValid) {
      return res.status(401).json({
        code: 401,
        message: "Current password is incorrect",
        data: null,
      });
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(
      newPassword,
      BCRYPT_SALT_ROUNDS
    );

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
    res.status(500).json({
      code: 500,
      message: "Failed to change password: " + error.message,
      data: null,
    });
  }
};

// Add this to the END of your src/controllers/authController.js file

// Debug: Check what we're exporting
console.log("🔍 Checking authController exports:");
console.log("- initializeRolesAndUsers:", typeof initializeRolesAndUsers);
console.log("- login:", typeof login);
console.log("- register:", typeof register);
console.log("- logout:", typeof logout);
console.log("- verifyToken:", typeof verifyToken);

// Make sure all required functions are defined before exporting
const exportedFunctions = {
  initializeRolesAndUsers,
  login,
  register,
  logout,
  verifyToken,
};

// Optional functions (only include if they exist)
if (typeof refreshToken !== "undefined") {
  exportedFunctions.refreshToken = refreshToken;
}
if (typeof getProfile !== "undefined") {
  exportedFunctions.getProfile = getProfile;
}
if (typeof updateProfile !== "undefined") {
  exportedFunctions.updateProfile = updateProfile;
}
if (typeof changePassword !== "undefined") {
  exportedFunctions.changePassword = changePassword;
}

console.log(
  "✅ Exporting authController functions:",
  Object.keys(exportedFunctions)
);

module.exports = exportedFunctions;

module.exports = {
  initializeRolesAndUsers,
  login,
  register,
  logout,
  verifyToken,
  refreshToken,
  getProfile,
  updateProfile,
  changePassword,
};
