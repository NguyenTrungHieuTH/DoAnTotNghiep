const sql = require('mssql');

// Support DB_HOST values like "HOST\\INSTANCE" (e.g. LAPTOP-S3NT2GKS\\SQLEXPRESS)
const rawHost = process.env.DB_HOST || 'localhost';
let serverName = rawHost;
let instanceName = null;
if (rawHost.includes('\\')) {
  const parts = rawHost.split('\\');
  serverName = parts[0];
  instanceName = parts[1];
}

const usePort = !instanceName; // if instance name provided, use instanceName instead of port
const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: serverName,
  port: usePort ? parseInt(process.env.DB_PORT || '1433', 10) : undefined,
  database: process.env.DB_NAME,
  options: {
    encrypt: false,
    trustServerCertificate: true,
    ...(instanceName ? { instanceName } : {})
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  }
};

let poolPromise;

const getPool = async () => {
  if (!poolPromise) {
    poolPromise = sql.connect(config);
  }
  return poolPromise;
};

const query = async (text, params = {}) => {
  const pool = await getPool();
  const request = pool.request();
  Object.entries(params).forEach(([key, value]) => {
    request.input(key, value);
  });
  return request.query(text);
};

module.exports = {
  sql,
  getPool,
  query
};
