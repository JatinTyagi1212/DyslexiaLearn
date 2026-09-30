/**
 * seed.js — One-time migration from JSON files → MongoDB
 * Run with: node seed.js
 *
 * This script reads all existing JSON data and inserts it into MongoDB.
 * It is SAFE to run multiple times — it uses upsert operations.
 */

import 'dotenv/config';
import mongoose from 'mongoose';
import fs       from 'fs';
import path     from 'path';
import { fileURLToPath } from 'url';
import bcrypt   from 'bcryptjs';

import User      from './models/User.js';
import Score     from './models/Score.js';
import LiveClass from './models/LiveClass.js';
import Module    from './models/Module.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir   = path.join(__dirname, 'data');

function readJSON(filename) {
  return JSON.parse(fs.readFileSync(path.join(dataDir, filename), 'utf-8'));
}

async function seed() {
  const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/dyslexialearn';
  console.log('🔌 Connecting to MongoDB:', MONGO_URI);
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected.\n');

  // ── 1. Users ─────────────────────────────────────────────────────────────
  const rawUsers = readJSON('users.json');
  console.log(`👥 Seeding ${rawUsers.length} users...`);

  for (const u of rawUsers) {
    await User.findOneAndUpdate(
      { uid: u.id },
      {
        uid:         u.id,
        name:        u.name,
        email:       u.email.toLowerCase(),
        password:    u.password,   // already bcrypt-hashed in JSON
        role:        u.role,
        class:       u.class,
        village:     u.village     || '',
        district:    u.district    || '',
        state:       u.state       || '',
        avatarId:    u.avatarId    || 1,
        totalPoints: u.totalPoints || 0,
        badges:      u.badges      || [],
        teacherId:   u.teacherId   || null,
        childIds:    u.childIds    || [],
        parentId:    u.parentId    || null,
      },
      { upsert: true, new: true }
    );
  }
  console.log('   ✅ Users done.\n');

  // ── 2. Scores ─────────────────────────────────────────────────────────────
  const rawScores = readJSON('scores.json');
  console.log(`🎮 Seeding ${rawScores.length} scores...`);

  for (const s of rawScores) {
    // Use the existing ID as a dedup key in a filter
    await Score.findOneAndUpdate(
      { userId: s.userId, gameId: s.gameId, completedAt: new Date(s.completedAt) },
      {
        userId:      s.userId,
        gameId:      s.gameId,
        gameTitle:   s.gameTitle,
        points:      s.points,
        accuracy:    s.accuracy,
        completedAt: new Date(s.completedAt),
      },
      { upsert: true, new: true }
    );
  }
  console.log('   ✅ Scores done.\n');

  // ── 3. Live Classes ───────────────────────────────────────────────────────
  const rawClasses = readJSON('liveclasses.json');
  console.log(`📅 Seeding ${rawClasses.length} live classes...`);

  for (const c of rawClasses) {
    await LiveClass.findOneAndUpdate(
      { lid: c.id },
      {
        lid:         c.id,
        title:       c.title,
        teacherId:   c.teacherId,
        teacherName: c.teacherName || '',
        scheduledAt: new Date(c.scheduledAt),
        status:      c.status,
        studentIds:  c.studentIds || [],
      },
      { upsert: true, new: true }
    );
  }
  console.log('   ✅ Live classes done.\n');

  // ── 4. Modules ────────────────────────────────────────────────────────────
  const rawModules = readJSON('modules.json');
  console.log(`📚 Seeding ${rawModules.length} modules...`);

  for (const m of rawModules) {
    await Module.findOneAndUpdate(
      { mid: m.id },
      {
        mid:         m.id,
        class:       m.class,
        subject:     m.subject,
        title:       m.title,
        type:        m.type,
        description: m.description || '',
        content: {
          instructions: m.content?.instructions || '',
          difficulty:   m.content?.difficulty   || 'easy',
        },
        videoUrl:    m.videoUrl || null,
      },
      { upsert: true, new: true }
    );
  }
  console.log('   ✅ Modules done.\n');

  // ── Summary ───────────────────────────────────────────────────────────────
  const counts = await Promise.all([
    User.countDocuments(),
    Score.countDocuments(),
    LiveClass.countDocuments(),
    Module.countDocuments(),
  ]);
  console.log('─────────────────────────────────────────');
  console.log(`🗄️  MongoDB "dyslexialearn" now contains:`);
  console.log(`   Users:        ${counts[0]}`);
  console.log(`   Scores:       ${counts[1]}`);
  console.log(`   Live Classes: ${counts[2]}`);
  console.log(`   Modules:      ${counts[3]}`);
  console.log('─────────────────────────────────────────');
  console.log('🎉 Seed complete! You can now start the server.\n');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
