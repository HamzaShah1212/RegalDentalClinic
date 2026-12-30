import mysql, { type Pool, type RowDataPacket } from 'mysql2/promise';

declare global {
  // eslint-disable-next-line no-var
  var regalMysqlPool: Pool | undefined;
}

function createPool() {
  // An empty password is valid for local MySQL installations (for example,
  // phpMyAdmin setups using root with no password). Check that the variable
  // exists rather than requiring a non-empty value.
  const required = ['MYSQL_HOST', 'MYSQL_USER', 'MYSQL_DATABASE'] as const;
  const missing = required.filter(key => !process.env[key]?.trim());
  if (missing.length) throw new Error(`Missing database settings: ${missing.join(', ')}`);

  return mysql.createPool({
    host: process.env.MYSQL_HOST,
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD ?? '',
    database: process.env.MYSQL_DATABASE || 'regaldental',
    waitForConnections: true,
    connectionLimit: 8,
    maxIdle: 4,
    idleTimeout: 60_000,
    queueLimit: 0,
    charset: 'utf8mb4',
  });
}

export function getPool() {
  if (!globalThis.regalMysqlPool) globalThis.regalMysqlPool = createPool();
  return globalThis.regalMysqlPool;
}

export interface GalleryCase extends RowDataPacket {
  id: number;
  title: string;
  treatment: string;
  summary: string;
  consent_confirmed: 0 | 1;
  published: 0 | 1;
  created_at: Date;
  before_mime?: string;
  after_mime?: string;
  before_image?: Buffer;
  after_image?: Buffer;
}

export interface SmilePreview extends RowDataPacket {
  id: number;
  label: string;
  title: string;
  description: string;
  step_one: string;
  step_two: string;
  step_three: string;
  is_active: 0 | 1;
  sort_order: number;
  created_at: Date;
  before_mime?: string;
  after_mime?: string;
  before_image?: Buffer;
  after_image?: Buffer;
}

export interface AdminAppointment extends RowDataPacket {
  id: number; full_name: string; phone: string; email: string | null; treatment: string;
  appointment_date: string; time_slot: string; notes: string | null; status: string; created_at: Date;
}

export interface AdminContactMessage extends RowDataPacket {
  id: number; name: string; phone: string; message: string; status: string; created_at: Date;
}

export async function getAdminDashboardData() {
  const pool = getPool();
  const [[appointmentRows], [contactRows], [appointmentStats], [messageStats], [caseStats], [previewStats]] = await Promise.all([
    pool.execute<AdminAppointment[]>('SELECT id, full_name, phone, email, treatment, appointment_date, time_slot, notes, status, created_at FROM appointments ORDER BY appointment_date DESC, id DESC LIMIT 100'),
    pool.execute<AdminContactMessage[]>('SELECT id, name, phone, message, status, created_at FROM contact_messages ORDER BY id DESC LIMIT 100'),
    pool.execute<Array<RowDataPacket & { total: number; pending: number; today: number }>>("SELECT COUNT(*) AS total, COALESCE(SUM(status = 'pending'), 0) AS pending, COALESCE(SUM(appointment_date = CURRENT_DATE), 0) AS today FROM appointments"),
    pool.execute<Array<RowDataPacket & { total: number; unread: number }>>("SELECT COUNT(*) AS total, COALESCE(SUM(status = 'unread'), 0) AS unread FROM contact_messages"),
    pool.execute<Array<RowDataPacket & { total: number; published: number }>>('SELECT COUNT(*) AS total, COALESCE(SUM(published = 1), 0) AS published FROM before_after_cases'),
    pool.execute<Array<RowDataPacket & { total: number; active: number }>>('SELECT COUNT(*) AS total, COALESCE(SUM(is_active = 1), 0) AS active FROM smile_previews'),
  ]);
  return { appointments: appointmentRows, messages: contactRows, stats: { appointments: appointmentStats[0], messages: messageStats[0], cases: caseStats[0], previews: previewStats[0] } };
}

export async function updateAdminRecordStatus(kind: 'appointment' | 'message', id: number, status: string) {
  const allowed = kind === 'appointment' ? ['pending', 'confirmed', 'completed', 'cancelled'] : ['unread', 'read', 'replied'];
  if (!allowed.includes(status)) throw new Error('Invalid status');
  const table = kind === 'appointment' ? 'appointments' : 'contact_messages';
  const [result] = await getPool().execute(`UPDATE ${table} SET status = ? WHERE id = ?`, [status, id]);
  return (result as { affectedRows: number }).affectedRows;
}

export async function getPublishedCases() {
  const [rows] = await getPool().execute<GalleryCase[]>(
    'SELECT id, title, treatment, summary, created_at FROM before_after_cases WHERE published = 1 ORDER BY created_at DESC, id DESC',
  );
  return rows;
}

export async function getAdminCases() {
  const [rows] = await getPool().execute<GalleryCase[]>(
    'SELECT id, title, treatment, summary, consent_confirmed, published, created_at FROM before_after_cases ORDER BY created_at DESC, id DESC',
  );
  return rows;
}

export async function getActiveSmilePreviews() {
  const [rows] = await getPool().execute<SmilePreview[]>(
    'SELECT id, label, title, description, step_one, step_two, step_three, sort_order, created_at FROM smile_previews WHERE is_active = 1 ORDER BY sort_order ASC, id ASC',
  );
  return rows;
}

export async function getAdminSmilePreviews() {
  const [rows] = await getPool().execute<SmilePreview[]>(
    'SELECT id, label, title, description, step_one, step_two, step_three, is_active, sort_order, created_at FROM smile_previews ORDER BY sort_order ASC, id ASC',
  );
  return rows;
}

export async function createAppointment(data: {
  fullName: string;
  phone: string;
  email?: string;
  treatment: string;
  date: string;
  time: string;
  notes?: string;
}) {
  await getPool().execute(
    `CREATE TABLE IF NOT EXISTS appointments (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      full_name VARCHAR(120) NOT NULL,
      phone VARCHAR(60) NOT NULL,
      email VARCHAR(120) NULL,
      treatment VARCHAR(120) NOT NULL,
      appointment_date DATE NOT NULL,
      time_slot VARCHAR(60) NOT NULL,
      notes TEXT NULL,
      status VARCHAR(32) NOT NULL DEFAULT 'pending',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id)
    ) ENGINE=InnoDB;`
  );

  const [result] = await getPool().execute(
    'INSERT INTO appointments (full_name, phone, email, treatment, appointment_date, time_slot, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [data.fullName, data.phone, data.email || null, data.treatment, data.date, data.time, data.notes || null]
  );
  return result;
}

export async function createContactMessage(data: {
  name: string;
  phone: string;
  message: string;
}) {
  await getPool().execute(
    `CREATE TABLE IF NOT EXISTS contact_messages (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      name VARCHAR(120) NOT NULL,
      phone VARCHAR(60) NOT NULL,
      message TEXT NOT NULL,
      status VARCHAR(32) NOT NULL DEFAULT 'unread',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id)
    ) ENGINE=InnoDB;`
  );

  const [result] = await getPool().execute(
    'INSERT INTO contact_messages (name, phone, message) VALUES (?, ?, ?)',
    [data.name, data.phone, data.message]
  );
  return result;
}

