import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { getDbStatus } from '../config/db.js';

// Define Mongoose Schema
const resumeSchema = new mongoose.Schema({
  userId: { type: String, required: true }, // Links resume to User Account
  name: { type: String, required: true },
  text: { type: String, required: true },
  score: { type: Number, required: true },
  metrics: {
    formatting: { type: Number, required: true },
    language: { type: Number, required: true },
    skills: { type: Number, required: true },
    jdMatch: { type: Number, default: 0 }
  },
  analysis: {
    summary: { type: String, required: true },
    strengths: [{ type: String }],
    improvements: [{ type: String }],
    criticalFixes: [{ type: String }]
  },
  skills: {
    technical: [{ type: String }],
    soft: [{ type: String }],
    tools: [{ type: String }]
  },
  jdKeywordsMatch: {
    matched: [{ type: String }],
    missing: [{ type: String }],
    density: { type: Number, default: 0 }
  },
  createdAt: { type: Date, default: Date.now }
});

// File-based database configuration for fallback
const LOCAL_DB_DIR = path.join(process.cwd(), 'data');
const LOCAL_DB_PATH = path.join(LOCAL_DB_DIR, 'db.json');

const ensureLocalDbExists = () => {
  if (!fs.existsSync(LOCAL_DB_DIR)) {
    fs.mkdirSync(LOCAL_DB_DIR, { recursive: true });
  }
  if (!fs.existsSync(LOCAL_DB_PATH)) {
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify([], null, 2), 'utf-8');
  }
};

const readLocalDb = () => {
  ensureLocalDbExists();
  try {
    const data = fs.readFileSync(LOCAL_DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading local database file:', error);
    return [];
  }
};

const writeLocalDb = (data) => {
  ensureLocalDbExists();
  try {
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing local database file:', error);
  }
};

// Local DB Mock Model
class LocalResume {
  constructor(data) {
    this._id = data._id || 'res_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    this.userId = data.userId;
    this.name = data.name;
    this.text = data.text;
    this.score = data.score;
    this.metrics = data.metrics || { formatting: 50, language: 50, skills: 50, jdMatch: 0 };
    this.analysis = data.analysis || { summary: '', strengths: [], improvements: [], criticalFixes: [] };
    this.skills = data.skills || { technical: [], soft: [], tools: [] };
    this.jdKeywordsMatch = data.jdKeywordsMatch || { matched: [], missing: [], density: 0 };
    this.createdAt = data.createdAt ? new Date(data.createdAt) : new Date();
  }

  async save() {
    const db = readLocalDb();
    const index = db.findIndex(item => item._id === this._id);
    const dataToSave = {
      _id: this._id,
      userId: this.userId,
      name: this.name,
      text: this.text,
      score: this.score,
      metrics: this.metrics,
      analysis: this.analysis,
      skills: this.skills,
      jdKeywordsMatch: this.jdKeywordsMatch,
      createdAt: this.createdAt.toISOString()
    };

    if (index !== -1) {
      db[index] = dataToSave;
    } else {
      db.push(dataToSave);
    }
    writeLocalDb(db);
    return this;
  }

  static async find(query = {}) {
    const db = readLocalDb();
    let results = db.map(item => new LocalResume(item));
    
    // Apply userId filter if specified
    if (query.userId) {
      results = results.filter(item => item.userId === query.userId);
    }
    
    return results.sort((a, b) => b.createdAt - a.createdAt);
  }

  static async findById(id) {
    const db = readLocalDb();
    const item = db.find(x => x._id === id);
    return item ? new LocalResume(item) : null;
  }

  static async findByIdAndDelete(id) {
    const db = readLocalDb();
    const index = db.findIndex(x => x._id === id);
    if (index !== -1) {
      const removed = db.splice(index, 1)[0];
      writeLocalDb(db);
      return new LocalResume(removed);
    }
    return null;
  }

  static async findByIdAndUpdate(id, updateData) {
    const db = readLocalDb();
    const index = db.findIndex(x => x._id === id);
    if (index !== -1) {
      const current = db[index];
      const updated = {
        ...current,
        ...updateData,
        metrics: updateData.metrics ? { ...current.metrics, ...updateData.metrics } : current.metrics,
        analysis: updateData.analysis ? { ...current.analysis, ...updateData.analysis } : current.analysis,
        skills: updateData.skills ? { ...current.skills, ...updateData.skills } : current.skills,
        jdKeywordsMatch: updateData.jdKeywordsMatch ? { ...current.jdKeywordsMatch, ...updateData.jdKeywordsMatch } : current.jdKeywordsMatch
      };
      
      db[index] = updated;
      writeLocalDb(db);
      return new LocalResume(updated);
    }
    return null;
  }
}

// Export a proxy/wrapper model that switches dynamically
const MongooseModel = mongoose.model('Resume', resumeSchema);

const ResumeWrapper = {
  find: async (query) => {
    if (getDbStatus()) {
      return await MongooseModel.find(query).sort({ createdAt: -1 });
    }
    return await LocalResume.find(query);
  },
  findById: async (id) => {
    if (getDbStatus() && mongoose.Types.ObjectId.isValid(id)) {
      return await MongooseModel.findById(id);
    }
    return await LocalResume.findById(id);
  },
  findByIdAndDelete: async (id) => {
    if (getDbStatus() && mongoose.Types.ObjectId.isValid(id)) {
      return await MongooseModel.findByIdAndDelete(id);
    }
    return await LocalResume.findByIdAndDelete(id);
  },
  findByIdAndUpdate: async (id, updateData) => {
    if (getDbStatus() && mongoose.Types.ObjectId.isValid(id)) {
      return await MongooseModel.findByIdAndUpdate(id, updateData, { new: true });
    }
    return await LocalResume.findByIdAndUpdate(id, updateData);
  },
  create: async (data) => {
    if (getDbStatus()) {
      return await MongooseModel.create(data);
    }
    const localRes = new LocalResume(data);
    return await localRes.save();
  },
  new: (data) => {
    if (getDbStatus()) {
      return new MongooseModel(data);
    }
    return new LocalResume(data);
  }
};

export default ResumeWrapper;
