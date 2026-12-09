import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import { getDbStatus } from '../config/db.js';

// import.meta.url is undefined when bundled to CommonJS (e.g. in Netlify Functions)
const __dirname = import.meta.url
  ? path.dirname(fileURLToPath(import.meta.url))
  : process.cwd();

// Define Mongoose Schema
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  avatar: { type: String, default: '' }, // Holds Base64 image data
  createdAt: { type: Date, default: Date.now }
});

// File-based database configuration for fallback
const IS_SERVERLESS = Boolean(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);
const LOCAL_DB_DIR = IS_SERVERLESS ? '/tmp/data' : path.resolve(__dirname, '../../data');
const LOCAL_USERS_PATH = path.join(LOCAL_DB_DIR, 'users.json');

const ensureUsersFileExists = () => {
  if (!fs.existsSync(LOCAL_DB_DIR)) {
    fs.mkdirSync(LOCAL_DB_DIR, { recursive: true });
  }
  if (!fs.existsSync(LOCAL_USERS_PATH)) {
    fs.writeFileSync(LOCAL_USERS_PATH, JSON.stringify([], null, 2), 'utf-8');
  }
};

const readLocalUsers = () => {
  ensureUsersFileExists();
  try {
    const data = fs.readFileSync(LOCAL_USERS_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading local users file:', error);
    return [];
  }
};

const writeLocalUsers = (data) => {
  ensureUsersFileExists();
  try {
    fs.writeFileSync(LOCAL_USERS_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing local users file:', error);
  }
};

// Local Users Mock Model
class LocalUser {
  constructor(data) {
    this._id = data._id || 'usr_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    this.name = data.name;
    this.email = data.email?.toLowerCase();
    this.password = data.password;
    this.avatar = data.avatar || '';
    this.createdAt = data.createdAt ? new Date(data.createdAt) : new Date();
  }

  async save() {
    const users = readLocalUsers();
    
    // Hash password if it's not already hashed (simple check: bcrypt hashes are 60 chars long)
    if (this.password && !this.password.startsWith('$2a$') && !this.password.startsWith('$2b$')) {
      const salt = await bcrypt.genSalt(10);
      this.password = await bcrypt.hash(this.password, salt);
    }

    const dataToSave = {
      _id: this._id,
      name: this.name,
      email: this.email,
      password: this.password,
      avatar: this.avatar,
      createdAt: this.createdAt.toISOString()
    };

    const index = users.findIndex(item => item._id === this._id);
    if (index !== -1) {
      users[index] = dataToSave;
    } else {
      // Check unique email during signup fallback
      const emailDuplicate = users.some(x => x.email === this.email && x._id !== this._id);
      if (emailDuplicate) {
        throw new Error('User with this email already exists');
      }
      users.push(dataToSave);
    }
    writeLocalUsers(users);
    return this;
  }

  async comparePassword(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
  }

  static async findOne({ email }) {
    const users = readLocalUsers();
    const lowerEmail = email?.toLowerCase();
    const user = users.find(x => x.email === lowerEmail);
    return user ? new LocalUser(user) : null;
  }

  static async findById(id) {
    const users = readLocalUsers();
    const user = users.find(x => x._id === id);
    return user ? new LocalUser(user) : null;
  }
}

// User Schema Middleware for Mongoose to hash passwords automatically
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Compare password helper for Mongoose
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Export a proxy/wrapper model that switches dynamically
const MongooseUserModel = mongoose.model('User', userSchema);

const UserWrapper = {
  findOne: async (query) => {
    if (getDbStatus()) {
      return await MongooseUserModel.findOne({ email: query.email?.toLowerCase() });
    }
    return await LocalUser.findOne(query);
  },
  findById: async (id) => {
    if (getDbStatus() && mongoose.Types.ObjectId.isValid(id)) {
      return await MongooseUserModel.findById(id);
    }
    return await LocalUser.findById(id);
  },
  create: async (data) => {
    if (getDbStatus()) {
      return await MongooseUserModel.create(data);
    }
    const localUser = new LocalUser(data);
    return await localUser.save();
  },
  findByIdAndUpdate: async (id, updateData) => {
    if (getDbStatus() && mongoose.Types.ObjectId.isValid(id)) {
      return await MongooseUserModel.findByIdAndUpdate(id, updateData, { new: true });
    }
    const user = await LocalUser.findById(id);
    if (user) {
      if (updateData.name !== undefined) user.name = updateData.name;
      if (updateData.email !== undefined) user.email = updateData.email?.toLowerCase();
      if (updateData.avatar !== undefined) user.avatar = updateData.avatar;
      if (updateData.password !== undefined) user.password = updateData.password;
      await user.save();
      return user;
    }
    return null;
  }
};

export default UserWrapper;
