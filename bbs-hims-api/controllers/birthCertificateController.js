import os from 'os';
import dns from 'dns/promises';
import { sql, getPool } from '../config/db.js';

/* ------------------------------------------------------------------
   Birth Certificate controller
   Procedures: HIMS_BIRTH_ENTRY_COUNTS_GET, _LOOKUPS_GET, _PATIENTS_GET,
               _GET, _SAVE
   SYS_ID + LOCA_CODE always come from the logged-in user (session).
   Status and Procedure are not in any table: they are not saved or
   returned, and the page always shows them empty (sir's rule).
   ------------------------------------------------------------------ */

const GENDERS = ['Male', 'Female', 'Other'];
const WEIGHT_MIN = 0.3;   // kg
const WEIGHT_MAX = 8;     // kg
const HEIGHT_MIN = 20;    // cm
const HEIGHT_MAX = 70;    // cm

// Max length of every text field (same as the HIMS_BIRTH columns)
const SIZES = {
  ipdNo: 50,
  babyName: 150,
  fatherName: 150,
  motherName: 150,
  issuedBy: 150,
  placeOfBirth: 250,
  handedOverTo: 150,
  relation: 50,
  address: 250,          // HIMS_MEDI_REG.PAT_ADDR is 250
  babyCondition: 500,
  deliveredBy: 150,
  administrator: 150,
};

// Required fields (sir's list) -> label used in the message
const REQUIRED = {
  babyName: 'Baby Name',
  gender: 'Gender',
  dob: 'Date Of Birth',
  time: 'Time Of Birth',
  motherName: 'Mother Name',
  weight: 'Birth Weight',
  placeOfBirth: 'Place Of Birth',
  address: 'Address',
  babyCondition: 'Baby Condition',
  deliveredBy: 'Delivered By',
};

// Save result code -> HTTP status
const RESULT_STATUS = { 1: 201, 2: 200, [-1]: 400, [-2]: 404, [-3]: 400, [-4]: 409, [-5]: 404, [-6]: 400, [-7]: 400, [-8]: 400, [-9]: 409 };

/* ---------------- helpers ---------------- */

const currentUser = (req) => req.user || null;

const text = (value) => (value === undefined || value === null ? '' : String(value).trim());

const userName = (user) => text(user?.name) || text(user?.username) || text(user?.userId);

const clientIp = (req) => {
  const forwarded = text(req.headers['x-forwarded-for']).split(',')[0].trim();
  const ip = forwarded || text(req.socket?.remoteAddress) || text(req.ip);
  return ip.replace(/^::ffff:/, '') || 'unknown';
};

const isLocalIp = (ip) => ip === '::1' || ip === '127.0.0.1' || ip === 'localhost';

// Machine name of the user: own PC for local calls, reverse DNS for others, else the IP
const machineName = async (ip) => {
  if (isLocalIp(ip)) return os.hostname();
  try {
    const names = await Promise.race([
      dns.reverse(ip),
      new Promise((resolve) => setTimeout(() => resolve([]), 1500)),
    ]);
    return names && names.length ? names[0] : ip;
  } catch {
    return ip;
  }
};

// Positive whole number or null (for ids from dropdowns)
const toId = (value) => {
  const raw = text(value);
  if (raw === '') return null;
  return /^\d{1,15}$/.test(raw) && Number(raw) > 0 ? Number(raw) : NaN;
};

const digitsOnly = (value) => text(value).replace(/[-\s]/g, '');

const sendError = (res, err, where) => {
  console.error(`[birth-certificates] ${where}:`, err);
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
};

const toDateText = (value) => {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return text(value).slice(0, 10);
};

/* ---------------- form validation ---------------- */

const readForm = (body = {}) => {
  const form = {
    ipdNo: text(body.ipdNo),
    consultant: text(body.consultant),
    babyName: text(body.babyName),
    gender: text(body.gender),
    dob: text(body.dob),
    time: text(body.time),
    fatherName: text(body.fatherName),
    motherName: text(body.motherName),
    province: text(body.province),
    city: text(body.city),
    district: text(body.district),
    issuedBy: text(body.issuedBy),
    weight: text(body.weight),
    height: text(body.height),
    motherCnic: digitsOnly(body.motherCnic),
    fatherCnic: digitsOnly(body.fatherCnic),
    placeOfBirth: text(body.placeOfBirth),
    handedOverTo: text(body.handedOverTo),
    relation: text(body.relation),
    address: text(body.address),
    babyCondition: text(body.babyCondition),
    deliveredBy: text(body.deliveredBy),
    administrator: text(body.administrator),
  };

  const error = (field, message) => ({ error: { field, message } });

  if (!form.ipdNo) return error('ipdNo', 'Select an admitted or discharged patient first.');

  for (const [field, label] of Object.entries(REQUIRED)) {
    if (!form[field]) return error(field, `${label} is required.`);
  }

  for (const [field, max] of Object.entries(SIZES)) {
    if (form[field].length > max) return error(field, `Maximum ${max} characters allowed.`);
  }

  if (!GENDERS.includes(form.gender)) return error('gender', 'Select a valid gender.');

  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.dob) || Number.isNaN(Date.parse(`${form.dob}T00:00:00`))) {
    return error('dob', 'Date Of Birth is not valid.');
  }
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(form.time)) return error('time', 'Time Of Birth is not valid.');

  const birthAt = new Date(`${form.dob}T${form.time}:00`);
  if (Number.isNaN(birthAt.getTime())) return error('dob', 'Date Of Birth is not valid.');
  if (birthAt.getTime() > Date.now()) return error('time', 'Date and Time Of Birth cannot be in the future.');

  const weight = Number(form.weight);
  if (!/^\d+(\.\d{1,3})?$/.test(form.weight) || weight < WEIGHT_MIN || weight > WEIGHT_MAX) {
    return error('weight', `Birth Weight must be between ${WEIGHT_MIN} and ${WEIGHT_MAX} kg.`);
  }

  if (form.height) {
    const height = Number(form.height);
    if (!/^\d+(\.\d)?$/.test(form.height) || height < HEIGHT_MIN || height > HEIGHT_MAX) {
      return error('height', `Height must be between ${HEIGHT_MIN} and ${HEIGHT_MAX} cm.`);
    }
  }

  if (form.motherCnic && !/^\d{13}$/.test(form.motherCnic)) return error('motherCnic', "Mother's CNIC must be 13 digits.");
  if (form.fatherCnic && !/^\d{13}$/.test(form.fatherCnic)) return error('fatherCnic', "Father's CNIC must be 13 digits.");

  const consultant = toId(form.consultant);
  const province = toId(form.province);
  const city = toId(form.city);
  const district = toId(form.district);

  if (Number.isNaN(consultant)) return error('consultant', 'Select a valid consultant.');
  if (Number.isNaN(province)) return error('province', 'Select a valid province.');
  if (Number.isNaN(city)) return error('city', 'Select a valid city.');
  if (Number.isNaN(district)) return error('district', 'Select a valid district.');
  if (city !== null && province === null) return error('province', 'Select Province first.');
  if (district !== null && city === null) return error('city', 'Select City first.');

  return { data: { ...form, consultant, province, city, district } };
};

/* ---------------- save (create + update) ---------------- */

const runSave = async (req, res, bNo) => {
  const user = currentUser(req);
  const { data, error } = readForm(req.body);
  if (error) return res.status(400).json({ message: error.message, field: error.field });

  const ip = clientIp(req);
  const term = await machineName(ip);
  const pool = await getPool();

  const result = await pool.request()
    .input('SYS_ID', sql.Int, user.sysId)
    .input('LOCA_CODE', sql.NVarChar(3), text(user.locaCode))
    .input('B_NO', sql.Numeric(18, 0), bNo)
    .input('IPD_NO', sql.NVarChar(50), data.ipdNo)
    .input('DOCT_CODE', sql.NVarChar(50), data.consultant === null ? null : String(data.consultant))
    .input('B_NAME', sql.NVarChar(150), data.babyName)
    .input('SEX', sql.NVarChar(50), data.gender)
    .input('DOB', sql.NVarChar(10), data.dob)
    .input('BIRTH_TIME', sql.NVarChar(5), data.time)
    .input('F_NAME', sql.NVarChar(150), data.fatherName || null)
    .input('M_NAME', sql.NVarChar(150), data.motherName)
    .input('PRV_ID', sql.Numeric(18, 0), data.province)
    .input('CT_ID', sql.Numeric(18, 0), data.city)
    .input('DIST_ID', sql.Numeric(18, 0), data.district)
    .input('ISS_BY', sql.NVarChar(150), data.issuedBy || null)
    .input('WT', sql.NVarChar(20), data.weight)
    .input('HT', sql.NVarChar(20), data.height || null)
    .input('M_CNIC', sql.NVarChar(20), data.motherCnic || null)
    .input('F_CNIC', sql.NVarChar(20), data.fatherCnic || null)
    .input('B_PLACE', sql.NVarChar(250), data.placeOfBirth)
    .input('HANDOVER_TO', sql.NVarChar(150), data.handedOverTo || null)
    .input('HANDOVER_RELATION', sql.NVarChar(50), data.relation || null)
    .input('ADDRESS', sql.NVarChar(250), data.address)
    .input('BABY_CONDITION', sql.NVarChar(500), data.babyCondition)
    .input('DELIVERED_BY', sql.NVarChar(150), data.deliveredBy)
    .input('ADMIN_NAME', sql.NVarChar(150), data.administrator || null)
    .input('USER_ID', sql.NVarChar(50), text(user.userId))
    .input('TERM', sql.NVarChar(150), term.slice(0, 150))
    .input('IP', sql.NVarChar(100), ip.slice(0, 100))
    .execute('HIMS_BIRTH_ENTRY_SAVE');

  const row = result.recordset?.[0];
  if (!row) return res.status(500).json({ message: 'Save did not return a result.' });

  const code = Number(row.Result);
  return res.status(RESULT_STATUS[code] || 400).json({
    result: code,
    message: row.Message,
    bNo: row.B_NO === null || row.B_NO === undefined ? null : Number(row.B_NO),
    birthNo: row.CERTIFICATE_NO || null,
    babyName: data.babyName,
  });
};

/* ---------------- handlers ---------------- */

// GET /api/birth-certificates/counts
export const getCounts = async (req, res) => {
  try {
    const user = currentUser(req);
    const pool = await getPool();
    const result = await pool.request()
      .input('SYS_ID', sql.Int, user.sysId)
      .input('LOCA_CODE', sql.NVarChar(3), text(user.locaCode))
      .execute('HIMS_BIRTH_ENTRY_COUNTS_GET');

    const row = result.recordset?.[0] || {};
    res.json({
      today: Number(row.TODAY_COUNT || 0),
      month: Number(row.MONTH_COUNT || 0),
      year: Number(row.YEAR_COUNT || 0),
      user: userName(user),
    });
  } catch (err) {
    sendError(res, err, 'getCounts');
  }
};

// GET /api/birth-certificates/lookups
export const getLookups = async (req, res) => {
  try {
    const user = currentUser(req);
    const pool = await getPool();
    const result = await pool.request()
      .input('SYS_ID', sql.Int, user.sysId)
      .input('LOCA_CODE', sql.NVarChar(3), text(user.locaCode))
      .execute('HIMS_BIRTH_ENTRY_LOOKUPS_GET');

    const [doctors = [], provinces = [], cities = [], districts = []] = result.recordsets || [];

    res.json({
      consultants: doctors.map((r) => ({ value: String(r.DOCT_CODE), label: r.DOCT_NAME })),
      provinces: provinces.map((r) => ({ value: String(r.PRV_ID), label: r.PRV_NAME })),
      cities: cities.map((r) => ({ value: String(r.CT_ID), label: r.CT_NAME, provinceId: String(r.PRV_ID) })),
      districts: districts.map((r) => ({
        value: String(r.DIST_ID),
        label: r.DIST_NAME,
        cityId: r.CT_ID === null || r.CT_ID === undefined ? '' : String(r.CT_ID),
      })),
    });
  } catch (err) {
    sendError(res, err, 'getLookups');
  }
};

// GET /api/birth-certificates/patients?search=&from=yyyy-mm-dd&to=yyyy-mm-dd&top=
export const getPatients = async (req, res) => {
  try {
    const user = currentUser(req);
    const search = text(req.query.search).slice(0, 100);
    const top = Math.min(Math.max(parseInt(req.query.top, 10) || 50, 1), 200);
    const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00`));
    const from = text(req.query.from);
    const to = text(req.query.to);
    if ((from && !isDate(from)) || (to && !isDate(to))) return res.status(400).json({ message: 'Date is not valid.' });

    const pool = await getPool();
    const result = await pool.request()
      .input('SYS_ID', sql.Int, user.sysId)
      .input('LOCA_CODE', sql.NVarChar(3), text(user.locaCode))
      .input('SEARCH', sql.NVarChar(100), search)
      .input('FROM_DATE', sql.NVarChar(10), from || null)
      .input('TO_DATE', sql.NVarChar(10), to || null)
      .input('TOP', sql.Int, top)
      .execute('HIMS_BIRTH_ENTRY_PATIENTS_GET');

    res.json((result.recordset || []).map((r) => ({
      ipdNo: text(r.IPD_NO),
      mrNo: text(r.M_R_NO),
      name: text(r.PAT_NAME),
      guardian: text(r.RELAT_NAME),
      cnic: text(r.PAT_NIC),
      address: text(r.PAT_ADDR),
      phone: text(r.PAT_P_NO),
      age: r.PAT_AGE === null || r.PAT_AGE === undefined ? '' : `${r.PAT_AGE} ${text(r.PAT_UNIT)}`.trim(),
      gender: text(r.PAT_GENDER),
      dob: toDateText(r.PAT_DOB),
      admissionDate: toDateText(r.ADMISSION_DATE),
      admissionTime: text(r.ADMISSION_TIME),
      dischargeDate: toDateText(r.DISCHARGE_DATE),
      ward: text(r.WARD_NAME),
      bed: text(r.BED_NO),
      consultant: text(r.DOCT_CODE),
      consultantName: text(r.DOCT_NAME),
      hasCert: r.HAS_CERT === 1,
      bNo: r.B_NO === null || r.B_NO === undefined ? null : Number(r.B_NO),
      birthNo: r.CERTIFICATE_NO || null,
    })));
  } catch (err) {
    sendError(res, err, 'getPatients');
  }
};

// GET /api/birth-certificates/:bNo
export const getCertificate = async (req, res) => {
  try {
    const bNo = toId(req.params.bNo);
    if (bNo === null || Number.isNaN(bNo)) return res.status(400).json({ message: 'Birth No is not valid.' });

    const user = currentUser(req);
    const pool = await getPool();
    const result = await pool.request()
      .input('SYS_ID', sql.Int, user.sysId)
      .input('LOCA_CODE', sql.NVarChar(3), text(user.locaCode))
      .input('B_NO', sql.Numeric(18, 0), bNo)
      .execute('HIMS_BIRTH_ENTRY_GET');

    const r = result.recordset?.[0];
    if (!r) return res.status(404).json({ message: 'Birth certificate was not found.' });

    const id = (value) => (value === null || value === undefined ? '' : String(value));

    res.json({
      bNo: Number(r.B_NO),
      birthNo: r.CERTIFICATE_NO,
      issueDate: toDateText(r.ISS_DATE),
      form: {
        mrNo: text(r.M_R_NO),
        ipdNo: text(r.IPD_NO),
        consultant: text(r.DOCT_CODE),
        babyName: text(r.B_NAME),
        gender: text(r.SEX),
        dob: text(r.DOB),
        time: text(r.BIRTH_TIME),
        fatherName: text(r.F_NAME),
        motherName: text(r.M_NAME),
        province: id(r.PRV_ID),
        city: id(r.CT_ID),
        district: id(r.DIST_ID),
        issuedBy: text(r.ISS_BY),
        weight: text(r.WT),
        height: text(r.HT),
        motherCnic: text(r.M_CNIC),
        fatherCnic: text(r.F_CNIC),
        placeOfBirth: text(r.B_PLACE),
        handedOverTo: text(r.HANDOVER_TO),
        relation: text(r.HANDOVER_RELATION),
        address: text(r.ADDRESS),
        babyCondition: text(r.BABY_CONDITION),
        deliveredBy: text(r.DELIVERED_BY),
        administrator: text(r.ADMIN_NAME),
      },
      names: {
        consultant: text(r.DOCT_NAME),
        province: text(r.PRV_NAME),
        city: text(r.CT_NAME),
        district: text(r.DIST_NAME),
      },
    });
  } catch (err) {
    sendError(res, err, 'getCertificate');
  }
};

// POST /api/birth-certificates
export const createCertificate = async (req, res) => {
  try {
    await runSave(req, res, null);
  } catch (err) {
    sendError(res, err, 'createCertificate');
  }
};

// PUT /api/birth-certificates/:bNo
export const updateCertificate = async (req, res) => {
  try {
    const bNo = toId(req.params.bNo);
    if (bNo === null || Number.isNaN(bNo)) return res.status(400).json({ message: 'Birth No is not valid.' });
    await runSave(req, res, bNo);
  } catch (err) {
    sendError(res, err, 'updateCertificate');
  }
};