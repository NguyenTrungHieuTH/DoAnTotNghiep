require('dotenv').config();
const bcrypt = require('bcryptjs');
const { query } = require('../src/config/db');

const users = [
  { username: 'admin', password: '1', role: 'admin', name: 'Admin User', email: 'admin@clinic.com' },
  { username: 'bs', password: '1', role: 'doctor', name: 'Dr. Nguyen Van A', email: 'doctor@clinic.com', specialization: 'General veterinarian', joinDate: '2024-01-15' },
  { username: 'letan', password: '1', role: 'receptionist', name: 'Le Tan Hong', email: 'receptionist@clinic.com', joinDate: '2024-02-10' },
  { username: 'duocsi', password: '1', role: 'pharmacist', name: 'Duoc Si Lan', email: 'pharmacist@clinic.com', joinDate: '2024-03-20' },
  { username: 'kh', password: '1', role: 'customer', name: 'Khach Hang Minh', email: 'customer@clinic.com' }
];

const seed = async () => {
  for (const user of users) {
    const existing = await query('SELECT id FROM users WHERE username = @username', { username: user.username });
    if (existing.recordset.length > 0) {
      continue;
    }
    const hash = await bcrypt.hash(user.password, 10);
    await query(
      `INSERT INTO users (username, password_hash, role, name, email, specialization, join_date)
       VALUES (@username, @passwordHash, @role, @name, @email, @specialization, @joinDate)`,
      {
        username: user.username,
        passwordHash: hash,
        role: user.role,
        name: user.name,
        email: user.email || null,
        specialization: user.specialization || null,
        joinDate: user.joinDate || null
      }
    );
  }

  // eslint-disable-next-line no-console
  console.log('Seed complete');
  process.exit(0);
};

seed().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
