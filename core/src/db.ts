import { Sequelize } from 'sequelize';
import * as mariadb from 'mariadb';
import { config } from './config';

export const sequelize = new Sequelize(config.db.name, config.db.user, config.db.pass, {
  host: config.db.host,
  port: config.db.port,
  dialect: 'mariadb',
  dialectModule: mariadb,
  logging: false,
  timezone: '+00:00',
  dialectOptions: {
    timezone: 'Z',
    // Diperlukan untuk database remote (mis. TiDB/Aiven/Railway) di Vercel.
    ...(config.db.ssl ? { ssl: { rejectUnauthorized: false } } : {}),
  },
  pool: {
    max: 2,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
  define: { charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci' },
});