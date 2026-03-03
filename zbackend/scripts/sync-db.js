const { sequelize } = require("../config/database");

// Load all models so they register with sequelize before sync
require("../models");

(async () => {
  try {
    console.log(
      "🔄 Running sequelize.sync({ alter: true }) to update database schema...",
    );
    await sequelize.sync({ alter: true });
    console.log("✅ Database schema updated successfully.");

    // Seed default roles if they don't exist
    const { Role } = require("../models");
    const defaultRoles = [
      "student",
      "faculty",
      "teacher",
      "lab_assistant",
      "lab_technician",
      "admin",
    ];
    console.log("🌱 Seeding default roles...");
    for (const roleName of defaultRoles) {
      const [role, created] = await Role.findOrCreate({
        where: { roleName },
        defaults: { roleName, status: "Active" },
      });
      if (created) console.log(`  ✅ Created role: ${roleName}`);
      else console.log(`  ℹ️  Role already exists: ${roleName}`);
    }
    console.log("✅ Default roles seeded.");

    process.exit(0);
  } catch (err) {
    console.error("❌ Error syncing database:", err);
    process.exit(1);
  }
})();
