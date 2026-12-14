import bcrypt from 'bcryptjs';
import User from '../models/User.js';

const DEMO_USERS = [
  { name: 'Quản trị viên', email: 'admin@demo.com', password: 'Admin@123', role: 'admin' },
  { name: 'Lan Nguyễn', email: 'member1@demo.com', password: 'Member@123', role: 'member' },
  { name: 'Minh Trần', email: 'member2@demo.com', password: 'Member@123', role: 'member' },
];

export const seedUsers = async (_ctx) => {
  const docs = await Promise.all(
    DEMO_USERS.map(async ({ password, ...rest }) => ({ ...rest, passwordHash: await bcrypt.hash(password, 10) }))
  );
  return User.insertMany(docs);
};
