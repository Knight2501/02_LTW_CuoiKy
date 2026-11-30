// server/src/seeds/categories.seed.js
import Category from '../models/Category.js';

const CATEGORY_NAMES = ['Món chính', 'Món canh', 'Món xào', 'Món chiên', 'Tráng miệng', 'Đồ uống'];

export const seedCategories = async (_ctx) => Category.insertMany(CATEGORY_NAMES.map((name) => ({ name })));
