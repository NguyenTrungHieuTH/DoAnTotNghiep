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

const services = [
  { name: 'Khám bệnh', description: 'Khám bệnh thông thường', price: 150000 },
  { name: 'Tiêm chủng', description: 'Tiêm vắc xin phòng bệnh', price: 100000 },
  { name: 'Tắm làm đẹp', description: 'Dịch vụ tắm và làm đẹp', price: 200000 }
];

const medicines = [
  { name: 'Amoxicillin', unit: 'viên', quantity: 100, costPerUnit: 5000, note: 'Kháng sinh' },
  { name: 'Dexamethasone', unit: 'viên', quantity: 50, costPerUnit: 3000, note: 'Chống viêm' },
  { name: 'Cephalexin', unit: 'viên', quantity: 80, costPerUnit: 4000, note: 'Kháng sinh' },
  { name: 'Vitamin B12', unit: 'viên', quantity: 200, costPerUnit: 2000, note: 'Vitamin' },
  { name: 'Ibuprofen', unit: 'viên', quantity: 150, costPerUnit: 2500, note: 'Giảm đau' },
  { name: 'Metronidazole', unit: 'viên', quantity: 60, costPerUnit: 3500, note: 'Kháng sinh' }
];

const owners = [
  { name: 'Nguyễn Minh Hà', phone: '0912345678', email: 'ha@example.com', address: '123 Nguyen Hue, Ho Chi Minh' },
  { name: 'Trần Thị Bích', phone: '0987654321', email: 'bich@example.com', address: '456 Le Loi, Ho Chi Minh' },
  { name: 'Pham Van Duc', phone: '0909876543', email: 'duc@example.com', address: '789 Vo Van Kiet, Ho Chi Minh' }
];

const pets = [
  { name: 'Mèo Tom', species: 'Mèo', breed: 'Anh lông dài', ownerId: null },
  { name: 'Chó Max', species: 'Chó', breed: 'Poodle', ownerId: null },
  { name: 'Mèo Kitty', species: 'Mèo', breed: 'Mèo Ba Tư', ownerId: null },
  { name: 'Chó Buddy', species: 'Chó', breed: 'Golden Retriever', ownerId: null }
];

const seed = async () => {
  console.log('Starting full seed...');

  // Seed Users
  console.log('Seeding users...');
  for (const user of users) {
    const existing = await query('SELECT id FROM users WHERE username = @username', { username: user.username });
    if (existing.recordset.length > 0) {
      console.log(`User ${user.username} already exists, skipping`);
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
    console.log(`User ${user.username} created`);
  }

  // Seed Services
  console.log('Seeding services...');
  for (const service of services) {
    const existing = await query('SELECT id FROM services WHERE name = @name', { name: service.name });
    if (existing.recordset.length > 0) {
      console.log(`Service ${service.name} already exists, skipping`);
      continue;
    }
    await query(
      `INSERT INTO services (name, description, price)
       VALUES (@name, @description, @price)`,
      {
        name: service.name,
        description: service.description,
        price: service.price
      }
    );
    console.log(`Service ${service.name} created`);
  }

  // Seed Medicines
  console.log('Seeding medicines...');
  for (const medicine of medicines) {
    const existing = await query('SELECT id FROM medicines WHERE name = @name', { name: medicine.name });
    if (existing.recordset.length > 0) {
      console.log(`Medicine ${medicine.name} already exists, skipping`);
      continue;
    }
    await query(
      `INSERT INTO medicines (name, unit, quantity, cost_per_unit, note)
       VALUES (@name, @unit, @quantity, @costPerUnit, @note)`,
      {
        name: medicine.name,
        unit: medicine.unit,
        quantity: medicine.quantity,
        costPerUnit: medicine.costPerUnit,
        note: medicine.note
      }
    );
    console.log(`Medicine ${medicine.name} created`);
  }

  // Seed Owners
  console.log('Seeding owners...');
  const ownerIds = [];
  for (const owner of owners) {
    const existing = await query('SELECT id FROM owners WHERE phone = @phone', { phone: owner.phone });
    if (existing.recordset.length > 0) {
      console.log(`Owner ${owner.name} already exists, skipping`);
      ownerIds.push(existing.recordset[0].id);
      continue;
    }
    const result = await query(
      `INSERT INTO owners (name, phone, email, address)
       OUTPUT INSERTED.id
       VALUES (@name, @phone, @email, @address)`,
      {
        name: owner.name,
        phone: owner.phone,
        email: owner.email,
        address: owner.address
      }
    );
    const id = result.recordset[0].id;
    ownerIds.push(id);
    console.log(`Owner ${owner.name} created with ID ${id}`);
  }

  // Seed Pets
  console.log('Seeding pets...');
  for (let i = 0; i < pets.length; i++) {
    const pet = pets[i];
    const ownerId = ownerIds[i % ownerIds.length];
    const existing = await query('SELECT id FROM pets WHERE name = @name AND owner_id = @ownerId', { name: pet.name, ownerId });
    if (existing.recordset.length > 0) {
      console.log(`Pet ${pet.name} for owner ${ownerId} already exists, skipping`);
      continue;
    }
    await query(
      `INSERT INTO pets (name, species, breed, owner_id)
       VALUES (@name, @species, @breed, @ownerId)`,
      {
        name: pet.name,
        species: pet.species,
        breed: pet.breed,
        ownerId
      }
    );
    console.log(`Pet ${pet.name} created for owner ${ownerId}`);
  }

  console.log('Full seed complete!');
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
