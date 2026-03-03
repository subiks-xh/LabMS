const { User, Role } = require("../models");

(async () => {
  try {
    console.log("🔄 Creating admin user...");

    // Find admin role
    const adminRole = await Role.findOne({ where: { roleName: "admin" } });
    if (!adminRole) {
      console.error("❌ Admin role not found. Run sync-db.js first.");
      process.exit(1);
    }

    // Check if admin user already exists
    const existingUser = await User.findOne({
      where: { userMail: "2312401@nec.edu.in" },
    });

    if (existingUser) {
      console.log("✅ Admin user already exists");
      process.exit(0);
    }

    // Create admin user (password hashed by beforeCreate hook)
    const adminUser = await User.create({
      userName: "Admin User",
      userMail: "2312401@nec.edu.in",
      userNumber: "2312401",
      password: "adminsm",
      roleId: adminRole.roleId,
      companyId: 0,
      status: "Active",
    });

    console.log("✅ Admin user created successfully:", adminUser.userMail);
    process.exit(0);
  } catch (err) {
    console.error("❌ Error creating admin user:", err.message);
    process.exit(1);
  }
})();
