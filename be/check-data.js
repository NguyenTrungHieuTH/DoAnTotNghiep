require('dotenv').config();
const sql = require('mssql');

const config = {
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

const checkData = async () => {
  console.log('🔍 Checking database data...\n');
  
  try {
    const pool = await sql.connect(config);
    console.log('✅ Connected to pet_clinic\n');
    
    const tables = [
      'users', 'owners', 'pets', 'services', 'medicines',
      'appointments', 'medical_records', 'prescriptions',
      'stock_transactions', 'payments', 'check_ins'
    ];
    
    // Đếm số dòng từng bảng
    console.log('📊 Row counts:');
    for (const table of tables) {
      const result = await pool.request().query(`SELECT COUNT(*) as cnt FROM ${table}`);
      const count = result.recordset[0].cnt;
      console.log(`   ${table}: ${count} rows`);
    }
    
    // Xem sample users
    console.log('\n👥 Sample USERS:');
    const usersRes = await pool.request().query('SELECT TOP 5 id, username, role, name FROM users');
    usersRes.recordset.forEach(u => {
      console.log(`   [${u.id}] ${u.username} (${u.role}) - ${u.name}`);
    });
    
    // Xem sample medicines
    console.log('\n💊 Sample MEDICINES:');
    const medsRes = await pool.request().query('SELECT TOP 5 id, name, unit, quantity, cost_per_unit FROM medicines');
    medsRes.recordset.forEach(m => {
      console.log(`   [${m.id}] ${m.name} - ${m.quantity}${m.unit} (${m.cost_per_unit}đ/unit)`);
    });
    
    // Xem sample appointments
    console.log('\n📅 Sample APPOINTMENTS:');
    const apptsRes = await pool.request().query('SELECT TOP 5 id, pet_name, owner_name, date, time, status FROM appointments');
    apptsRes.recordset.forEach(a => {
      console.log(`   [${a.id}] ${a.pet_name} (${a.owner_name}) - ${a.date} ${a.time} - ${a.status}`);
    });
    
    // Xem sample payments
    console.log('\n💰 Sample PAYMENTS:');
    const paysRes = await pool.request().query('SELECT TOP 5 id, owner_id, pet_id, amount, method, status FROM payments');
    paysRes.recordset.forEach(p => {
      console.log(`   [${p.id}] Owner:${p.owner_id} Pet:${p.pet_id} - ${p.amount}đ (${p.method}) - ${p.status}`);
    });
    
    await pool.close();
    console.log('\n✅ Check complete!');
    
  } catch (err) {
    console.error('❌ Error:');
    console.error(err.message);
    process.exit(1);
  }
};

checkData();
