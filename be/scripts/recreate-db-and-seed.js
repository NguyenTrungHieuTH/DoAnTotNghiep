require('dotenv').config();
const sql = require('mssql');
const bcrypt = require('bcryptjs');

const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '1433'),
  options: {
    encrypt: false,
    trustServerCertificate: true
  }
};

const users = [
  { username: 'admin', password: '1', role: 'admin', name: 'Admin User', email: 'admin@clinic.com' },
  { username: 'bs', password: '1', role: 'doctor', name: 'Dr. Nguyen Van A', email: 'doctor@clinic.com', specialization: 'General veterinarian', joinDate: '2024-01-15' },
  { username: 'letan', password: '1', role: 'receptionist', name: 'Le Tan Hong', email: 'receptionist@clinic.com', joinDate: '2024-02-10' },
  { username: 'duocsi', password: '1', role: 'pharmacist', name: 'Duoc Si Lan', email: 'pharmacist@clinic.com', joinDate: '2024-03-20' },
  { username: 'kh', password: '1', role: 'customer', name: 'Khach Hang Minh', email: 'customer@clinic.com' }
];

// Dữ liệu thật cho các bảng khác
const owners = [
  { name: 'Nguyen Van B', phone: '0901000001', email: 'owner1@example.com', address: '1 Nguyen Trai, Ha Noi' },
  { name: 'Tran Thi C', phone: '0901000002', email: 'owner2@example.com', address: '2 Le Loi, Ho Chi Minh' },
  { name: 'Le Van D', phone: '0901000003', email: 'owner3@example.com', address: '3 Hai Ba Trung, Da Nang' },
  { name: 'Pham Thi E', phone: '0901000004', email: 'owner4@example.com', address: '4 Vo Thi Sau, Can Tho' }
];

const pets = [
  { ownerName: 'Nguyen Van B', name: 'Milo', species: 'Dog', breed: 'Poodle', age: 3, gender: 'Male', weight: 6.5, color: 'White', status: 'active' },
  { ownerName: 'Nguyen Van B', name: 'Luna', species: 'Cat', breed: 'British Shorthair', age: 2, gender: 'Female', weight: 4.2, color: 'Gray', status: 'active' },
  { ownerName: 'Tran Thi C', name: 'Bong', species: 'Dog', breed: 'Corgi', age: 4, gender: 'Female', weight: 10.1, color: 'Brown', status: 'active' },
  { ownerName: 'Le Van D', name: 'Miumiu', species: 'Cat', breed: 'Munchkin', age: 1, gender: 'Female', weight: 3.0, color: 'White', status: 'active' },
  { ownerName: 'Pham Thi E', name: 'Cun', species: 'Dog', breed: 'Shiba Inu', age: 5, gender: 'Male', weight: 8.3, color: 'Red', status: 'active' }
];

const services = [
  { name: 'Khám tổng quát', category: 'Examination', price: 150000, duration: 30, description: 'Khám sức khỏe tổng quát cho thú cưng.' },
  { name: 'Khám chuyên khoa', category: 'Examination', price: 250000, duration: 45, description: 'Khám chuyên sâu theo tình trạng bệnh.' },
  { name: 'Tiêm phòng vaccine', category: 'Vaccination', price: 200000, duration: 20, description: 'Tiêm phòng các loại vaccine định kỳ.' },
  { name: 'Siêu âm', category: 'Imaging', price: 300000, duration: 30, description: 'Siêu âm chẩn đoán.' },
  { name: 'Xét nghiệm máu', category: 'Lab', price: 350000, duration: 40, description: 'Xét nghiệm máu tổng quát.' }
];

const medicines = [
  { name: 'Amoxicillin', unit: 'viên', quantity: 200, costPerUnit: 5000, note: 'Kháng sinh phổ rộng' },
  { name: 'Vitamin B complex', unit: 'ống', quantity: 150, costPerUnit: 3000, note: 'Bổ sung vitamin nhóm B' },
  { name: 'Antiparasitic', unit: 'viên', quantity: 100, costPerUnit: 8000, note: 'Thuốc tẩy giun, ký sinh trùng' },
  { name: 'Pain Relief', unit: 'viên', quantity: 120, costPerUnit: 7000, note: 'Giảm đau cho thú cưng' }
];

const recreateDB = async () => {
  console.log('🔄 Starting database recreation...\n');
  
  try {
    // Connect to master to drop/create database
    const masterPool = await sql.connect(config);
    console.log('✅ Connected to SQL Server (master)');
    
    // Drop existing database
    await masterPool.request().query(`
      IF EXISTS (SELECT * FROM sys.databases WHERE name = 'pet_clinic')
      BEGIN
        ALTER DATABASE pet_clinic SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
        DROP DATABASE pet_clinic;
      END
    `);
    console.log('✅ Dropped existing pet_clinic database');
    
    // Create new database
    await masterPool.request().query('CREATE DATABASE pet_clinic');
    console.log('✅ Created new pet_clinic database');
    
    await masterPool.close();
    
    // Connect to new database and create tables
    const dbConfig = {
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      server: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '1433'),
      database: process.env.DB_NAME,
      options: {
        encrypt: false,
        trustServerCertificate: true
      }
    };
    
    const dbPool = await sql.connect(dbConfig);
    console.log('✅ Connected to pet_clinic database\n');
    
    // Create tables
    const tables = [
      `CREATE TABLE users (
        id INT IDENTITY(1,1) PRIMARY KEY,
        username NVARCHAR(50) NOT NULL UNIQUE,
        password_hash NVARCHAR(255) NOT NULL,
        role NVARCHAR(30) NOT NULL,
        name NVARCHAR(100) NOT NULL,
        email NVARCHAR(100) NULL,
        phone NVARCHAR(30) NULL,
        specialization NVARCHAR(100) NULL,
        join_date DATE NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
      )`,
      `CREATE TABLE owners (
        id INT IDENTITY(1,1) PRIMARY KEY,
        name NVARCHAR(100) NOT NULL,
        phone NVARCHAR(30) NULL,
        email NVARCHAR(100) NULL,
        address NVARCHAR(255) NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
      )`,
      `CREATE TABLE pets (
        id INT IDENTITY(1,1) PRIMARY KEY,
        owner_id INT NULL,
        owner_name NVARCHAR(100) NULL,
        name NVARCHAR(100) NOT NULL,
        species NVARCHAR(50) NOT NULL,
        breed NVARCHAR(100) NULL,
        age INT NULL,
        gender NVARCHAR(20) NULL,
        weight DECIMAL(6,2) NULL,
        color NVARCHAR(100) NULL,
        microchip NVARCHAR(100) NULL,
        allergies NVARCHAR(MAX) NULL,
        medical_history NVARCHAR(MAX) NULL,
        status NVARCHAR(30) NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT fk_pets_owner FOREIGN KEY (owner_id) REFERENCES owners(id) ON DELETE SET NULL
      )`,
      `CREATE TABLE services (
        id INT IDENTITY(1,1) PRIMARY KEY,
        name NVARCHAR(100) NOT NULL,
        category NVARCHAR(50) NULL,
        price INT NULL,
        duration INT NULL,
        description NVARCHAR(500) NULL
      )`,
      `CREATE TABLE appointments (
        id INT IDENTITY(1,1) PRIMARY KEY,
        pet_id INT NULL,
        owner_id INT NULL,
        doctor_id INT NULL,
        pet_name NVARCHAR(100) NULL,
        owner_name NVARCHAR(100) NULL,
        date DATE NOT NULL,
        time TIME NOT NULL,
        reason NVARCHAR(255) NULL,
        status NVARCHAR(30) NOT NULL DEFAULT 'scheduled',
        created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT fk_appointments_pet FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE SET NULL,
        CONSTRAINT fk_appointments_owner FOREIGN KEY (owner_id) REFERENCES owners(id) ON DELETE SET NULL,
        CONSTRAINT fk_appointments_doctor FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE SET NULL
      )`,
      `CREATE TABLE medical_records (
        id INT IDENTITY(1,1) PRIMARY KEY,
        pet_id INT NULL,
        owner_id INT NULL,
        doctor_id INT NULL,
        service_id INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        symptoms NVARCHAR(1000) NULL,
        diagnosis NVARCHAR(1000) NULL,
        treatment_plan NVARCHAR(2000) NULL,
        vitals_json NVARCHAR(MAX) NULL,
        dispensed_medicines_json NVARCHAR(MAX) NULL,
        total_medicines_cost INT NULL,
        pharmacist_fulfilled BIT NOT NULL DEFAULT 0,
        pharmacist_fulfilled_at DATETIME2 NULL,
        CONSTRAINT fk_medical_records_pet FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE SET NULL,
        CONSTRAINT fk_medical_records_owner FOREIGN KEY (owner_id) REFERENCES owners(id) ON DELETE SET NULL,
        CONSTRAINT fk_medical_records_doctor FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE SET NULL,
        CONSTRAINT fk_medical_records_service FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE SET NULL
      )`,
      `CREATE TABLE medicines (
        id INT IDENTITY(1,1) PRIMARY KEY,
        name NVARCHAR(100) NOT NULL,
        unit NVARCHAR(30) NOT NULL,
        quantity INT NOT NULL DEFAULT 0,
        cost_per_unit INT NOT NULL DEFAULT 0,
        note NVARCHAR(255) NULL
      )`,
      `CREATE TABLE prescriptions (
        id INT IDENTITY(1,1) PRIMARY KEY,
        medical_record_id INT NOT NULL,
        medicine_id INT NULL,
        name NVARCHAR(100) NOT NULL,
        dosage NVARCHAR(100) NULL,
        quantity INT NOT NULL,
        CONSTRAINT fk_prescriptions_record FOREIGN KEY (medical_record_id) REFERENCES medical_records(id) ON DELETE CASCADE,
        CONSTRAINT fk_prescriptions_medicine FOREIGN KEY (medicine_id) REFERENCES medicines(id) ON DELETE SET NULL
      )`,
      `CREATE TABLE stock_transactions (
        id INT IDENTITY(1,1) PRIMARY KEY,
        type NVARCHAR(10) NOT NULL,
        medicine_id INT NULL,
        medicine_name NVARCHAR(100) NOT NULL,
        quantity INT NOT NULL,
        cost_per_unit INT NOT NULL,
        total_cost INT NOT NULL,
        expiry_date DATE NULL,
        supplier NVARCHAR(100) NULL,
        reason NVARCHAR(255) NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT fk_stock_transactions_medicine FOREIGN KEY (medicine_id) REFERENCES medicines(id) ON DELETE SET NULL
      )`,
      `CREATE TABLE payments (
        id INT IDENTITY(1,1) PRIMARY KEY,
        owner_id INT NULL,
        pet_id INT NULL,
        appointment_id INT NULL,
        amount INT NOT NULL,
        method NVARCHAR(50) NULL,
        status NVARCHAR(20) NOT NULL DEFAULT 'completed',
        description NVARCHAR(255) NULL,
        transaction_id NVARCHAR(100) NULL,
        paid_at DATETIME2 NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT fk_payments_owner FOREIGN KEY (owner_id) REFERENCES owners(id) ON DELETE SET NULL,
        CONSTRAINT fk_payments_pet FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE SET NULL,
        CONSTRAINT fk_payments_appointment FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL
      )`,
      `CREATE TABLE check_ins (
        id INT IDENTITY(1,1) PRIMARY KEY,
        owner_id INT NULL,
        pet_id INT NULL,
        appointment_id INT NULL,
        pet_name NVARCHAR(100) NOT NULL,
        owner_name NVARCHAR(100) NOT NULL,
        doctor_name NVARCHAR(100) NULL,
        date DATE NULL,
        time TIME NULL,
        purpose NVARCHAR(255) NULL,
        status NVARCHAR(30) NOT NULL,
        details_json NVARCHAR(MAX) NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT fk_check_ins_owner FOREIGN KEY (owner_id) REFERENCES owners(id) ON DELETE SET NULL,
        CONSTRAINT fk_check_ins_pet FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE SET NULL,
        CONSTRAINT fk_check_ins_appointment FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL
      )`
    ];
    
    for (let i = 0; i < tables.length; i++) {
      console.log(`📝 Creating table ${i + 1}/${tables.length}...`);
      await dbPool.request().query(tables[i]);
    }
    
    console.log('✅ All tables created successfully\n');

    // ---- SEED USERS ----
    console.log('🌱 Seeding users...\n');
    for (const user of users) {
      const hash = await bcrypt.hash(user.password, 10);

      const request = dbPool.request();
      request.input('username', sql.NVarChar(50), user.username);
      request.input('passwordHash', sql.NVarChar(255), hash);
      request.input('role', sql.NVarChar(30), user.role);
      request.input('name', sql.NVarChar(100), user.name);
      request.input('email', sql.NVarChar(100), user.email || null);
      request.input('specialization', sql.NVarChar(100), user.specialization || null);
      request.input('joinDate', sql.Date, user.joinDate || null);

      await request.query(`
        INSERT INTO users (username, password_hash, role, name, email, specialization, join_date)
        VALUES (@username, @passwordHash, @role, @name, @email, @specialization, @joinDate)
      `);

      console.log(`✅ Created user: ${user.username} (${user.role})`);
    }

    // Lấy lại user IDs (đặc biệt là bác sĩ, lễ tân, dược sĩ, khách hàng)
    const usersResult = await dbPool.request().query('SELECT id, username, name, role FROM users');
    const userMap = {};
    usersResult.recordset.forEach((u) => {
      userMap[u.username] = u;
    });

    // ---- SEED OWNERS ----
    console.log('\n🌱 Seeding owners...');
    for (const owner of owners) {
      const req = dbPool.request();
      req.input('name', sql.NVarChar(100), owner.name);
      req.input('phone', sql.NVarChar(30), owner.phone || null);
      req.input('email', sql.NVarChar(100), owner.email || null);
      req.input('address', sql.NVarChar(255), owner.address || null);
      await req.query(`
        INSERT INTO owners (name, phone, email, address)
        VALUES (@name, @phone, @email, @address)
      `);
      console.log(`✅ Owner: ${owner.name}`);
    }

    const ownersResult = await dbPool.request().query('SELECT id, name FROM owners');
    const ownerMap = {};
    ownersResult.recordset.forEach((o) => {
      ownerMap[o.name] = o;
    });

    // ---- SEED PETS ----
    console.log('\n🌱 Seeding pets...');
    for (const pet of pets) {
      const owner = ownerMap[pet.ownerName];
      const req = dbPool.request();
      req.input('ownerId', sql.Int, owner ? owner.id : null);
      req.input('ownerName', sql.NVarChar(100), pet.ownerName);
      req.input('name', sql.NVarChar(100), pet.name);
      req.input('species', sql.NVarChar(50), pet.species);
      req.input('breed', sql.NVarChar(100), pet.breed || null);
      req.input('age', sql.Int, pet.age || null);
      req.input('gender', sql.NVarChar(20), pet.gender || null);
      req.input('weight', sql.Decimal(6, 2), pet.weight || null);
      req.input('color', sql.NVarChar(100), pet.color || null);
      req.input('status', sql.NVarChar(30), pet.status || null);

      await req.query(`
        INSERT INTO pets (owner_id, owner_name, name, species, breed, age, gender, weight, color, status)
        VALUES (@ownerId, @ownerName, @name, @species, @breed, @age, @gender, @weight, @color, @status)
      `);
      console.log(`✅ Pet: ${pet.name} (owner: ${pet.ownerName})`);
    }

    const petsResult = await dbPool.request().query('SELECT id, name, owner_name FROM pets');
    const petMap = {};
    petsResult.recordset.forEach((p) => {
      petMap[`${p.owner_name}::${p.name}`] = p;
    });

    // ---- SEED SERVICES ----
    console.log('\n🌱 Seeding services...');
    for (const service of services) {
      const req = dbPool.request();
      req.input('name', sql.NVarChar(100), service.name);
      req.input('category', sql.NVarChar(50), service.category || null);
      req.input('price', sql.Int, service.price || null);
      req.input('duration', sql.Int, service.duration || null);
      req.input('description', sql.NVarChar(500), service.description || null);
      await req.query(`
        INSERT INTO services (name, category, price, duration, description)
        VALUES (@name, @category, @price, @duration, @description)
      `);
      console.log(`✅ Service: ${service.name}`);
    }

    const servicesResult = await dbPool.request().query('SELECT id, name FROM services');
    const serviceMap = {};
    servicesResult.recordset.forEach((s) => {
      serviceMap[s.name] = s;
    });

    // ---- SEED MEDICINES ----
    console.log('\n🌱 Seeding medicines & stock transactions...');
    for (const med of medicines) {
      const req = dbPool.request();
      req.input('name', sql.NVarChar(100), med.name);
      req.input('unit', sql.NVarChar(30), med.unit);
      req.input('quantity', sql.Int, med.quantity);
      req.input('cost', sql.Int, med.costPerUnit);
      req.input('note', sql.NVarChar(255), med.note || null);
      await req.query(`
        INSERT INTO medicines (name, unit, quantity, cost_per_unit, note)
        VALUES (@name, @unit, @quantity, @cost, @note)
      `);
      console.log(`✅ Medicine: ${med.name}`);
    }

    const medsResult = await dbPool.request().query('SELECT id, name, cost_per_unit FROM medicines');
    const medMap = {};
    medsResult.recordset.forEach((m) => {
      medMap[m.name] = m;
    });

    // Thêm vài giao dịch nhập kho (stock_transactions)
    for (const medName of Object.keys(medMap)) {
      const med = medMap[medName];
      const quantity = 50;
      const costPerUnit = med.cost_per_unit;
      const totalCost = quantity * costPerUnit;
      const req = dbPool.request();
      req.input('type', sql.NVarChar(10), 'import');
      req.input('medicineId', sql.Int, med.id);
      req.input('medicineName', sql.NVarChar(100), medName);
      req.input('quantity', sql.Int, quantity);
      req.input('cost', sql.Int, costPerUnit);
      req.input('total', sql.Int, totalCost);
      req.input('supplier', sql.NVarChar(100), 'Nha cung cap A');
      req.input('reason', sql.NVarChar(255), 'Nhap kho ban dau');
      await req.query(`
        INSERT INTO stock_transactions (type, medicine_id, medicine_name, quantity, cost_per_unit, total_cost, supplier, reason)
        VALUES (@type, @medicineId, @medicineName, @quantity, @cost, @total, @supplier, @reason)
      `);
    }

    // ---- SEED APPOINTMENTS, MEDICAL_RECORDS, PRESCRIPTIONS, PAYMENTS, CHECK_INS ----
    console.log('\n🌱 Seeding appointments, medical records, prescriptions, payments, check-ins...');

    const doctor = userMap.bs; // bac si
    const receptionist = userMap.letan;
    const pharmacist = userMap.duocsi;

    // tạo vài lịch hẹn cho từng pet
    const now = new Date();
    const appointmentInserts = [];
    for (const pet of petsResult.recordset) {
      const date = new Date(now.getTime() + Math.floor(Math.random() * 5) * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().slice(0, 10);
      // Dùng chuỗi HH:MM:SS, để SQL tự convert TIME
      const timeStr = '09:00:00';

      const owner = ownerMap[pet.owner_name];
      const req = dbPool.request();
      req.input('petId', sql.Int, pet.id);
      req.input('ownerId', sql.Int, owner ? owner.id : null);
      req.input('doctorId', sql.Int, doctor ? doctor.id : null);
      req.input('petName', sql.NVarChar(100), pet.name);
      req.input('ownerName', sql.NVarChar(100), pet.owner_name);
      req.input('date', sql.Date, dateStr);
      req.input('time', sql.NVarChar(8), timeStr);
      req.input('reason', sql.NVarChar(255), 'Khám sức khỏe định kỳ');
      req.input('status', sql.NVarChar(30), 'completed');

      const insertResult = await req.query(`
        INSERT INTO appointments (pet_id, owner_id, doctor_id, pet_name, owner_name, date, time, reason, status)
        OUTPUT INSERTED.*
        VALUES (@petId, @ownerId, @doctorId, @petName, @ownerName, @date, @time, @reason, @status)
      `);
      appointmentInserts.push(insertResult.recordset[0]);
    }

    // Tạo medical_records, prescriptions, payments, check_ins cho mỗi appointment
    for (const appt of appointmentInserts) {
      const pet = petsResult.recordset.find((p) => p.id === appt.pet_id);
      const owner = ownersResult.recordset.find((o) => o.id === appt.owner_id);
      const service = serviceMap['Khám tổng quát'] || servicesResult.recordset[0];

      // medical record
      const mrReq = dbPool.request();
      mrReq.input('petId', sql.Int, appt.pet_id);
      mrReq.input('ownerId', sql.Int, appt.owner_id);
      mrReq.input('doctorId', sql.Int, appt.doctor_id);
      mrReq.input('serviceId', sql.Int, service ? service.id : null);
      mrReq.input('symptoms', sql.NVarChar(1000), 'Mệt mỏi nhẹ, chán ăn');
      mrReq.input('diagnosis', sql.NVarChar(1000), 'Viêm dạ dày nhẹ');
      mrReq.input('treatment', sql.NVarChar(2000), 'Nghỉ ngơi, dùng thuốc giảm đau và kháng viêm liều nhẹ.');
      const mrResult = await mrReq.query(`
        INSERT INTO medical_records (pet_id, owner_id, doctor_id, service_id, symptoms, diagnosis, treatment_plan)
        OUTPUT INSERTED.*
        VALUES (@petId, @ownerId, @doctorId, @serviceId, @symptoms, @diagnosis, @treatment)
      `);
      const mr = mrResult.recordset[0];

      // prescription (1-2 loại thuốc)
      const medList = Object.values(medMap).slice(0, 2);
      let totalMedicinesCost = 0;
      for (const med of medList) {
        const qty = 5;
        const prReq = dbPool.request();
        prReq.input('mrId', sql.Int, mr.id);
        prReq.input('medId', sql.Int, med.id);
        prReq.input('name', sql.NVarChar(100), med.name);
        prReq.input('dosage', sql.NVarChar(100), '2 lần/ngày');
        prReq.input('quantity', sql.Int, qty);
        await prReq.query(`
          INSERT INTO prescriptions (medical_record_id, medicine_id, name, dosage, quantity)
          VALUES (@mrId, @medId, @name, @dosage, @quantity)
        `);
        totalMedicinesCost += qty * med.cost_per_unit;
      }

      // update total_medicines_cost
      await dbPool.request()
        .input('id', sql.Int, mr.id)
        .input('total', sql.Int, totalMedicinesCost)
        .query('UPDATE medical_records SET total_medicines_cost = @total WHERE id = @id');

      // payment
      const payReq = dbPool.request();
      const servicePrice = service && service.price ? service.price : 0;
      const amount = servicePrice + (totalMedicinesCost || 0);
      payReq.input('ownerId', sql.Int, appt.owner_id);
      payReq.input('petId', sql.Int, appt.pet_id);
      payReq.input('apptId', sql.Int, appt.id);
      payReq.input('amount', sql.Int, amount);
      payReq.input('method', sql.NVarChar(50), 'cash');
      payReq.input('status', sql.NVarChar(20), 'completed');
      payReq.input('description', sql.NVarChar(255), 'Thanh toán khám và thuốc');
      await payReq.query(`
        INSERT INTO payments (owner_id, pet_id, appointment_id, amount, method, status, description, paid_at)
        VALUES (@ownerId, @petId, @apptId, @amount, @method, @status, @description, SYSUTCDATETIME())
      `);

      // check-in
      const ciReq = dbPool.request();
      ciReq.input('ownerId', sql.Int, appt.owner_id);
      ciReq.input('petId', sql.Int, appt.pet_id);
      ciReq.input('apptId', sql.Int, appt.id);
      ciReq.input('petName', sql.NVarChar(100), pet ? pet.name : '');
      ciReq.input('ownerName', sql.NVarChar(100), owner ? owner.name : '');
      ciReq.input('doctorName', sql.NVarChar(100), doctor ? doctor.name : null);
      ciReq.input('date', sql.Date, appt.date);
      // truyền dạng chuỗi, SQL sẽ convert sang TIME
      ciReq.input('time', sql.NVarChar(8), '09:00:00');
      ciReq.input('purpose', sql.NVarChar(255), appt.reason);
      ciReq.input('status', sql.NVarChar(30), 'done');
      await ciReq.query(`
        INSERT INTO check_ins (owner_id, pet_id, appointment_id, pet_name, owner_name, doctor_name, date, time, purpose, status)
        VALUES (@ownerId, @petId, @apptId, @petName, @ownerName, @doctorName, @date, @time, @purpose, @status)
      `);
    }

    await dbPool.close();

    console.log('\n✅ Database recreation + full seed completed successfully!');
    console.log('\n📋 Login credentials:');
    console.log('   admin / 1');
    console.log('   bs / 1');
    console.log('   letan / 1');
    console.log('   duocsi / 1');
    console.log('   kh / 1');
    
  } catch (err) {
    console.error('❌ Error:');
    console.error(err.message);
    process.exit(1);
  }
};

recreateDB();
