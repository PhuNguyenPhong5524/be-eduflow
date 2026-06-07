import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

import User from '../models/user.js';
import Provider from '../models/provider.js';
import Category from '../models/category.js';
import Course from '../models/course/course.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const DATA_DIR = path.join(__dirname, 'seed-data');

function readJsonFile(fileName) {
  const filePath = path.join(DATA_DIR, fileName);
  const raw = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(raw);
}


function convertMongoExport(value) {
  if (Array.isArray(value)) {
    return value.map(convertMongoExport);
  }

  if (value && typeof value === 'object') {
    if (value.$oid) {
      return new mongoose.Types.ObjectId(value.$oid);
    }

    if (value.$date) {
      return new Date(value.$date);
    }

    if (value.$numberLong) {
      return Number(value.$numberLong);
    }

    if (value.$numberInt) {
      return Number(value.$numberInt);
    }

    if (value.$numberDouble) {
      return Number(value.$numberDouble);
    }

    const result = {};

    for (const key of Object.keys(value)) {
      result[key] = convertMongoExport(value[key]);
    }

    return result;
  }

  return value;
}

function normalizeUsers(users) {
  return users.map((user) => {
    const cloned = { ...user };

    delete cloned.__v;

    cloned.refreshToken = null;

    if (cloned.isActive === undefined) {
      cloned.isActive = true;
    }

    if (cloned.role) {
      cloned.role = String(cloned.role).toLowerCase();
    }

    return cloned;
  });
}

function normalizeProviders(providers) {
  return providers.map((provider) => {
    const cloned = { ...provider };

    delete cloned.__v;

    if (!cloned.status) {
      cloned.status = 'approved';
    }

    if (Array.isArray(cloned.images)) {
      cloned.images = cloned.images[0] || '';
    }

    return cloned;
  });
}

function normalizeCategories(categories) {
  return categories.map((category) => {
    const cloned = { ...category };

    delete cloned.__v;

    return cloned;
  });
}

function normalizeCourses(courses) {
  return courses.map((course) => {
    const cloned = { ...course };

    delete cloned.__v;

    // Trong file JSON có vài field feature là string "false"/"true".
    if (cloned.feature === 'false') {
      cloned.feature = false;
    }

    if (cloned.feature === 'true') {
      cloned.feature = true;
    }

    if (cloned.isActive === undefined) {
      cloned.isActive = true;
    }

    return cloned;
  });
}

async function seed() {
  try {
    // Bạn đang dùng MONGO_URI trong .env.
    // MONGODB_URI để dự phòng nếu sau này đổi tên biến.
    const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error('Missing MONGO_URI or MONGODB_URI in .env');
    }

    await mongoose.connect(mongoUri);
    console.log('MongoDB connected');

    const usersRaw = readJsonFile('users.json');
    const providersRaw = readJsonFile('providers.json');
    const categoriesRaw = readJsonFile('categories.json');
    const coursesRaw = readJsonFile('courses.json');

    const users = normalizeUsers(convertMongoExport(usersRaw));
    const providers = normalizeProviders(convertMongoExport(providersRaw));
    const categories = normalizeCategories(convertMongoExport(categoriesRaw));
    const courses = normalizeCourses(convertMongoExport(coursesRaw));

    console.log('Clearing old data...');

    // Xóa theo thứ tự ngược quan hệ phụ thuộc.
    await Course.deleteMany({});
    await Provider.deleteMany({});
    await Category.deleteMany({});
    await User.deleteMany({});

    console.log('Inserting seed data...');

    // Insert theo thứ tự để giữ quan hệ:
    // users -> categories -> providers -> courses
    await User.insertMany(users);
    await Category.insertMany(categories);
    await Provider.insertMany(providers);
    await Course.insertMany(courses);

    console.log('Seed completed successfully');
    console.log(`Users: ${users.length}`);
    console.log(`Categories: ${categories.length}`);
    console.log(`Providers: ${providers.length}`);
    console.log(`Courses: ${courses.length}`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);

    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }

    process.exit(1);
  }
}

seed();