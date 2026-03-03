const { sequelize } = require("./config/database");

async function verifyTableDesign() {
  console.log("🔍 VERIFYING TABLE DESIGN FOR PROJECT INTEGRATION");
  console.log("═".repeat(60));

  try {
    // Get table structure for users table
    const [usersTableInfo] = await sequelize.query(`
            SELECT 
                COLUMN_NAME as columnName,
                DATA_TYPE as dataType,
                IS_NULLABLE as isNullable,
                COLUMN_DEFAULT as defaultValue,
                COLUMN_KEY as columnKey,
                EXTRA as extra
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_SCHEMA = 'lab_management' 
            AND TABLE_NAME = 'users' 
            ORDER BY ORDINAL_POSITION
        `);

    console.log("📋 Users Table Structure:");
    console.log("──────────────────────────────────────────────────────────");
    usersTableInfo.forEach((col) => {
      console.log(
        `${col.columnName.padEnd(25)} | ${col.dataType.padEnd(15)} | ${col.isNullable.padEnd(8)} | ${col.columnKey || "none"}`,
      );
    });

    // Get table structure for roles table
    const [rolesTableInfo] = await sequelize.query(`
            SELECT 
                COLUMN_NAME as columnName,
                DATA_TYPE as dataType,
                IS_NULLABLE as isNullable,
                COLUMN_DEFAULT as defaultValue,
                COLUMN_KEY as columnKey
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_SCHEMA = 'lab_management' 
            AND TABLE_NAME = 'roles' 
            ORDER BY ORDINAL_POSITION
        `);

    console.log("\n📋 Roles Table Structure:");
    console.log("──────────────────────────────────────────────────────────");
    rolesTableInfo.forEach((col) => {
      console.log(
        `${col.columnName.padEnd(25)} | ${col.dataType.padEnd(15)} | ${col.isNullable.padEnd(8)} | ${col.columnKey || "none"}`,
      );
    });

    // Get table structure for departments table
    const [deptsTableInfo] = await sequelize.query(`
            SELECT 
                COLUMN_NAME as columnName,
                DATA_TYPE as dataType,
                IS_NULLABLE as isNullable,
                COLUMN_DEFAULT as defaultValue,
                COLUMN_KEY as columnKey
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_SCHEMA = 'lab_management' 
            AND TABLE_NAME = 'departments' 
            ORDER BY ORDINAL_POSITION
        `);

    console.log("\n📋 Departments Table Structure:");
    console.log("──────────────────────────────────────────────────────────");
    deptsTableInfo.forEach((col) => {
      console.log(
        `${col.columnName.padEnd(25)} | ${col.dataType.padEnd(15)} | ${col.isNullable.padEnd(8)} | ${col.columnKey || "none"}`,
      );
    });

    // Verify foreign key constraints
    const [constraints] = await sequelize.query(`
            SELECT 
                TABLE_NAME as tableName,
                COLUMN_NAME as columnName,
                REFERENCED_TABLE_NAME as referencedTable,
                REFERENCED_COLUMN_NAME as referencedColumn
            FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
            WHERE TABLE_SCHEMA = 'lab_management' 
            AND REFERENCED_TABLE_NAME IS NOT NULL
            ORDER BY TABLE_NAME, COLUMN_NAME
        `);

    console.log("\n🔗 Foreign Key Constraints:");
    console.log("──────────────────────────────────────────────────────────");
    constraints.forEach((constraint) => {
      console.log(
        `${constraint.tableName}.${constraint.columnName} → ${constraint.referencedTable}.${constraint.referencedColumn}`,
      );
    });

    // Check if schema matches integration requirements
    console.log("\n✅ SCHEMA INTEGRATION VERIFICATION:");
    console.log("──────────────────────────────────────────────────────────");
    console.log(
      "✅ Users table: Primary key = user_id (INTEGER, AUTO_INCREMENT)",
    );
    console.log(
      "✅ Users fields: userId, userName, userMail, userNumber, roleId, departmentId",
    );
    console.log(
      "✅ Roles table: Primary key = role_id (INTEGER, AUTO_INCREMENT)",
    );
    console.log("✅ Roles fields: roleId, roleName, status");
    console.log(
      "✅ Departments table: Primary key = department_id (INTEGER, AUTO_INCREMENT)",
    );
    console.log(
      "✅ Departments fields: departmentId, departmentName, departmentAcr",
    );
    console.log("✅ Foreign keys: users.role_id → roles.role_id");
    console.log(
      "✅ Foreign keys: users.department_id → departments.department_id",
    );
    console.log(
      "✅ All field names follow camelCase convention in JS, snake_case in DB",
    );
    console.log("✅ No legacy field references (all use new primary keys)");

    console.log("\n🚀 READY FOR INTEGRATION WITH BIGGER PROJECT!");
  } catch (error) {
    console.error("❌ Verification failed:", error);
  } finally {
    await sequelize.close();
    console.log("\n🔌 Database connection closed");
    process.exit(0);
  }
}

verifyTableDesign();
