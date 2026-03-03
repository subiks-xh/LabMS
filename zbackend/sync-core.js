const { sequelize } = require('./config/database');

// Load only core models
const Role = require('./models/Role');
const Department = require('./models/Department'); 
const User = require('./models/User');

(async () => {
  try {
    console.log('?? Syncing core models only...');
    
    // Sync in order
    await Role.sync({ force: true });
    console.log('? Roles table created');
    
    await Department.sync({ force: true });
    console.log('? Departments table created');
    
    await User.sync({ force: true }); 
    console.log('? Users table created');

    // Seed default roles
    const defaultRoles = [
      'student', 'faculty', 'teacher',
      'lab_assistant', 'lab_technician', 'admin'
    ];
    console.log('?? Seeding default roles...');
    for (const roleName of defaultRoles) {
      const [role, created] = await Role.findOrCreate({
        where: { roleName },
        defaults: { roleName, status: 'Active' }
      });
      if (created) console.log(`  ? Created role: ${roleName}`);
    }
    console.log('? Default roles seeded.');

    process.exit(0);
  } catch (err) {
    console.error('? Error syncing database:', err);
    process.exit(1);
  }
})();
