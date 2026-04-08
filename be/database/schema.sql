CREATE TABLE users (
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
);

CREATE TABLE owners (
  id INT IDENTITY(1,1) PRIMARY KEY,
  name NVARCHAR(100) NOT NULL,
  phone NVARCHAR(30) NULL,
  email NVARCHAR(100) NULL,
  address NVARCHAR(255) NULL,
  created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE pets (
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
);

CREATE TABLE services (
  id INT IDENTITY(1,1) PRIMARY KEY,
  name NVARCHAR(100) NOT NULL,
  category NVARCHAR(50) NULL,
  price INT NULL,
  duration INT NULL,
  description NVARCHAR(500) NULL
);

CREATE TABLE appointments (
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
);

CREATE TABLE medical_records (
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
  -- Patient info from form (doctor entered data)
  patient_owner_name NVARCHAR(100) NULL,
  patient_pet_name NVARCHAR(100) NULL,
  patient_phone NVARCHAR(30) NULL,
  -- Service info from form
  service_purpose NVARCHAR(255) NULL,
  service_mode NVARCHAR(30) NULL,
  -- Follow-up info
  has_follow_up BIT NULL,
  follow_up_date DATE NULL,
  follow_up_time TIME NULL,
  follow_up_note NVARCHAR(500) NULL,
  -- Vaccination data (JSON for complex fields)
  vaccination_data_json NVARCHAR(MAX) NULL,
  -- Grooming data (JSON for complex fields)
  grooming_data_json NVARCHAR(MAX) NULL,
  CONSTRAINT fk_medical_records_pet FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE SET NULL,
  CONSTRAINT fk_medical_records_owner FOREIGN KEY (owner_id) REFERENCES owners(id) ON DELETE SET NULL,
  CONSTRAINT fk_medical_records_doctor FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_medical_records_service FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE SET NULL
);

CREATE TABLE medicines (
  id INT IDENTITY(1,1) PRIMARY KEY,
  name NVARCHAR(100) NOT NULL,
  unit NVARCHAR(30) NOT NULL,
  quantity INT NOT NULL DEFAULT 0,
  cost_per_unit INT NOT NULL DEFAULT 0,
  note NVARCHAR(255) NULL
);

CREATE TABLE prescriptions (
  id INT IDENTITY(1,1) PRIMARY KEY,
  medical_record_id INT NOT NULL,
  medicine_id INT NULL,
  name NVARCHAR(100) NOT NULL,
  dosage NVARCHAR(100) NULL,
  quantity INT NOT NULL,
  CONSTRAINT fk_prescriptions_record FOREIGN KEY (medical_record_id) REFERENCES medical_records(id) ON DELETE CASCADE,
  CONSTRAINT fk_prescriptions_medicine FOREIGN KEY (medicine_id) REFERENCES medicines(id) ON DELETE SET NULL
);

CREATE TABLE stock_transactions (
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
);

CREATE TABLE payments (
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
);

CREATE TABLE check_ins (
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
  order_num NVARCHAR(50) NULL,
  created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
  CONSTRAINT fk_check_ins_owner FOREIGN KEY (owner_id) REFERENCES owners(id) ON DELETE SET NULL,
  CONSTRAINT fk_check_ins_pet FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE SET NULL,
  CONSTRAINT fk_check_ins_appointment FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL
);
