import sequelize from '../config/database';
import Job from '../models/job';

export async function migrateJobTable() {
  try {
    console.log('🔄 Starting job table migration...');
    
    // Sync the database with the updated model
    await sequelize.sync({ alter: true });
    
    console.log('✅ Job table migration completed successfully!');
    console.log('📋 New columns added:');
    console.log('   - assignedTo (INTEGER, nullable)');
    console.log('   - isPrivate (BOOLEAN, default: false)');
    console.log('   - status enum updated to include "assigned" and "private"');
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  }
}

// Run migration if this file is executed directly
if (require.main === module) {
  migrateJobTable()
    .then(() => {
      console.log('🎉 Migration completed!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Migration failed:', error);
      process.exit(1);
    });
}





