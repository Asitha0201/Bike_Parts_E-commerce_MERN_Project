require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./src/models/User");
const Role = require("./src/models/Role");

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/ecommerce");
    console.log("Connected to MongoDB");

    // Create roles if they don't exist
    let adminRole = await Role.findOne({ name: "ADMIN" });
    if (!adminRole) {
      adminRole = new Role({
        name: "ADMIN",
        description: "Administrator role with full access"
      });
      await adminRole.save();
      console.log("ADMIN role created");
    } else {
      console.log("ADMIN role already exists");
    }

    let customerRole = await Role.findOne({ name: "CUSTOMER" });
    if (!customerRole) {
      customerRole = new Role({
        name: "CUSTOMER",
        description: "Customer role with limited access"
      });
      await customerRole.save();
      console.log("CUSTOMER role created");
    } else {
      console.log("CUSTOMER role already exists");
    }

    // Check if admin user already exists
    const existingAdmin = await User.findOne({ email: "amiru@gmail.com" });
    if (existingAdmin) {
      console.log("Admin user already exists");
    } else {
      // Hash password
      const hashedPassword = await bcrypt.hash("asitha@123", 10);

      // Create admin user
      const adminUser = new User({
        username: "asitha",
        email: "asitha@gmail.com",
        password: hashedPassword,
        firstName: "Asitha",
        lastName: "Pathirathna",
        role: adminRole._id,
        isActive: true,
        emailVerified: true, // Set to true for initial admin
      });

      await adminUser.save();
      console.log("Admin user created successfully");
      console.log("Email: asitha@gmail.com");
      console.log("Password: asitha@123");
    }

    console.log("Seeding completed successfully");
  } catch (error) {
    console.error("Error seeding database:", error);
  } finally {
    await mongoose.connection.close();
    console.log("Database connection closed");
  }
};

seedDatabase();
