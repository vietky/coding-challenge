import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

const isDocker = process.env.NODE_ENV === 'production' || process.env.DOCKER_ENV === 'true';
// console.log('isDocker', isDocker);

const cfg = {
  dialect: 'mysql',
  host: isDocker ? process.env.DB_HOST_DOCKER : process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '3306'),
  database: process.env.DB_NAME || 'product_db',
  username: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'password',
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000
  },
  define: {
    timestamps: true,
    underscored: false,
    freezeTableName: true
  }
}
console.log('cfg', cfg);
const sequelize = new Sequelize(cfg as any);

export default sequelize;