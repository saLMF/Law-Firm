import { DataTypes, Model, InferAttributes, InferCreationAttributes, CreationOptional } from 'sequelize';
import { sequelize } from '../db';

export class Admin extends Model<InferAttributes<Admin>, InferCreationAttributes<Admin>> {
  declare id: CreationOptional<number>;
  declare name: string;
  declare email: string;
  declare passwordHash: string;
  declare resetTokenHash: CreationOptional<string | null>;
  declare resetTokenExpires: CreationOptional<Date | null>;
}
Admin.init(
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(120), allowNull: false },
    email: { type: DataTypes.STRING(190), allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING(100), allowNull: false },
    resetTokenHash: { type: DataTypes.STRING(64), allowNull: true },
    resetTokenExpires: { type: DataTypes.DATE, allowNull: true },
  },
  { sequelize, tableName: 'admins' },
);

export class Article extends Model<InferAttributes<Article>, InferCreationAttributes<Article>> {
  declare id: CreationOptional<number>;
  declare title: string;
  declare slug: string;
  declare excerpt: string;
  declare content: string;
  declare coverImage: string;
  declare category: string;
  declare status: 'draft' | 'published';
  declare publishedAt: CreationOptional<Date | null>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}
Article.init(
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    title: { type: DataTypes.STRING(200), allowNull: false },
    slug: { type: DataTypes.STRING(220), allowNull: false, unique: true },
    excerpt: { type: DataTypes.STRING(500), allowNull: false, defaultValue: '' },
    content: { type: DataTypes.TEXT('long'), allowNull: false },
    coverImage: { type: DataTypes.STRING(300), allowNull: false, defaultValue: '' },
    category: { type: DataTypes.STRING(80), allowNull: false, defaultValue: 'Umum' },
    status: { type: DataTypes.ENUM('draft', 'published'), allowNull: false, defaultValue: 'draft' },
    publishedAt: { type: DataTypes.DATE, allowNull: true },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  { sequelize, tableName: 'articles', indexes: [{ fields: ['status', 'publishedAt'] }] },
);

export class NewsletterSubscriber extends Model<InferAttributes<NewsletterSubscriber>, InferCreationAttributes<NewsletterSubscriber>> {
  declare id: CreationOptional<number>;
  declare email: string;
  declare createdAt: CreationOptional<Date>;
}
NewsletterSubscriber.init(
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    email: { type: DataTypes.STRING(190), allowNull: false, unique: true },
    createdAt: DataTypes.DATE,
  },
  { sequelize, tableName: 'newsletter_subscribers', updatedAt: false },
);

export class Service extends Model<InferAttributes<Service>, InferCreationAttributes<Service>> {
  declare id: CreationOptional<number>;
  declare title: string;
  declare description: string;
  declare image: string;
  declare sortOrder: number;
  declare isActive: boolean;
}
Service.init(
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    title: { type: DataTypes.STRING(160), allowNull: false },
    description: { type: DataTypes.STRING(600), allowNull: false },
    image: { type: DataTypes.STRING(300), allowNull: false, defaultValue: '' },
    sortOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { sequelize, tableName: 'services' },
);

export class Message extends Model<InferAttributes<Message>, InferCreationAttributes<Message>> {
  declare id: CreationOptional<number>;
  declare name: string;
  declare email: string;
  declare phone: string;
  declare subject: string;
  declare message: string;
  declare isRead: CreationOptional<boolean>;
  declare emailSent: CreationOptional<boolean>;
  declare createdAt: CreationOptional<Date>;
}
Message.init(
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(120), allowNull: false },
    email: { type: DataTypes.STRING(190), allowNull: false },
    phone: { type: DataTypes.STRING(40), allowNull: false, defaultValue: '' },
    subject: { type: DataTypes.STRING(200), allowNull: false, defaultValue: '' },
    message: { type: DataTypes.TEXT, allowNull: false },
    isRead: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    emailSent: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    createdAt: DataTypes.DATE,
  },
  { sequelize, tableName: 'messages', updatedAt: false },
);

export class Setting extends Model<InferAttributes<Setting>, InferCreationAttributes<Setting>> {
  declare key: string;
  declare value: string;
}
Setting.init(
  {
    key: { type: DataTypes.STRING(80), primaryKey: true },
    value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
  },
  { sequelize, tableName: 'settings', timestamps: false },
);

/** Pengaturan situs yang dikelola admin. `public: true` berarti boleh dibaca front end. */
export const SETTING_DEFS = {
  whatsappNumber: { public: true, default: '6281200000000' },
  whatsappMessage: { public: true, default: 'Halo Albayan Madani & Rekan, saya ingin berkonsultasi mengenai masalah hukum.' },
  phone: { public: true, default: '' },
  email: { public: true, default: '' },
  address: { public: true, default: 'Jalan Sultan Agung Km 28, Medan Satria, Pondok Ungu, Bekasi, Jawa Barat' },
  mapUrl: { public: true, default: 'https://www.google.com/maps/search/?api=1&query=Jalan+Sultan+Agung+KM+28+Medan+Satria+Pondok+Ungu+Bekasi' },
  notifyEmail: { public: false, default: '' },
} as const;
export type SettingKey = keyof typeof SETTING_DEFS;
