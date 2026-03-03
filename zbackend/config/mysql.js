import { Sequelize } from "sequelize";
import dotenv from "dotenv";

dotenv.config();

// Log the connection configuration
console.log("═══════════════════════════════════════════════════════");
console.log("🗄️  DATABASE CONNECTION CONFIGURATION");
console.log("═══════════════════════════════════════════════════════");
console.log(`🌍 Mode: ${process.env.NODE_ENV || "development"}`);
console.log(`📍 Host: ${process.env.DB_HOST_LOCAL || "localhost"}`);
console.log(`🔌 Port: ${process.env.DB_PORT_LOCAL || "3306"}`);
console.log(`📦 Database: ${process.env.DB_NAME || "lab_management"}`);
console.log(`👤 User: ${process.env.DB_USER || "root"}`);
console.log("═══════════════════════════════════════════════════════\n");

// Database configuration
export const sequelize = new Sequelize({
  dialect: "mysql",
  host: process.env.DB_HOST_LOCAL || "localhost",
  port: process.env.DB_PORT_LOCAL || 3306,
  database: process.env.DB_NAME || "lab_management",
  username: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",

  // Connection pool settings
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },

  // Logging settings
  logging: (msg) => {
    if (msg.includes("Executing (default): SELECT 1+1")) {
      return;
    }
    console.log(msg);
  },

  // Timezone and charset
  timezone: "+00:00",
  define: {
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci",
    underscored: true,
    timestamps: true,
    freezeTableName: true,
  },

  dialectOptions: {
    charset: "utf8mb4",
    dateStrings: true,
    typeCast: true,
  },
});

export default sequelize;
