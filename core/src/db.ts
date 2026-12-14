import { Sequelize } from 'sequelize';
import { config } from './config';

export const sequelize = new Sequelize(config.db.name, config.db.user, config.db.pass, {
  host: config.db.host,
  port: config.db.port,
  dialect: 'mariadb',
  logging: false,
  timezone: '+00:00',
  dialectOptions: { timezone: 'Z' },
  define: { charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci' },
});
