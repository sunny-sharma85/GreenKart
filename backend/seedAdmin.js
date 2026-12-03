
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const UserModel = require("./src/models/user.model");
const config = require("./src/config/config"); // Apne config file ka exact naam/path check karein

const dbUrl = config.MONGO_URI|| config.MONGO_URI || process.env.MONGO_URI;

async function createAdmin() {
  try {
    await mongoose.connect(dbUrl);

    const adminEmail = config.ADMIN_EMAIL;
    const existingAdmin = await UserModel.findOne({ email: adminEmail });

    if (existingAdmin) {
      console.log("Admin already exists:", adminEmail);
      await mongoose.disconnect();
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash(config.ADMIN_PASSWORD, 10);

    const adminUser = await UserModel.create({
      fullName: "GreenKart Admin",
      email: adminEmail,
      password: hashedPassword,
      role: "admin",
    });

    console.log("Admin created successfully:", adminUser.email);
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Error creating admin:", error.message);
    process.exit(1);
  }
}

createAdmin();