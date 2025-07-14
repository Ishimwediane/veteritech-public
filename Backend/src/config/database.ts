import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

const sequelize = new Sequelize(
  process.env.DB_NAME as string,
  process.env.DB_USER as string,
  process.env.DB_PASSWORD as string,
  {
    host: process.env.DB_HOST,
    dialect: 'postgres',
  }
);

export default sequelize;
// import { Sequelize } from 'sequelize';
// import dotenv from 'dotenv';

// dotenv.config();

// const databaseUrl = process.env.DB_URL;
// if (!databaseUrl) {
//   throw new Error('DATABASE_URL environment variable is not set');
// }

// const sequelize = new Sequelize(databaseUrl, {
//   dialect: 'postgres',
//   protocol: 'postgres',
//   dialectOptions: {
//     ssl: {
//       require: true,
//       rejectUnauthorized: false, // needed for Render managed DB SSL
//     },
//   },
// });

// export default sequelize;
