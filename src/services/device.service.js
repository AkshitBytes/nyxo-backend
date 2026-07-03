import crypto from 'crypto';
import DeviceAuth from '../models/DeviceAuth.js';
import User from '../models/User.js';

const EXPIRY_MINUTES = 10;
const POLL_INTERVAL_SECONDS = 5;

function generateDeviceCode() {
  return crypto.randomBytes(32).toString('hex'); //device code
}

function generateUserCode() {
  //readable user code
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    if (i === 4) code += '-';
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export async function startDeviceAuth() {
  const deviceCode = generateDeviceCode();
  const userCode = generateUserCode();
  const expiresAt = new Date(Date.now() + EXPIRY_MINUTES * 60 * 1000);

  await DeviceAuth.create({ deviceCode, userCode, expiresAt });

  return {
    deviceCode,
    userCode,
    verificationUrl: `${process.env.DASHBOARD_URL}/device?code=${userCode}`,
    expiresIn: EXPIRY_MINUTES * 60,
    interval: POLL_INTERVAL_SECONDS
  };
}

export async function pollDeviceAuth(deviceCode) {
  const record = await DeviceAuth.findOne({ deviceCode });

  if (!record) return { status: 'error', error: 'invalid_device_code' };
  if (record.expiresAt < new Date()) return { status: 'error', error: 'expired_token' };
  if (record.status === 'pending') return { status: 'pending' };

  return { status: 'authorized', apiKey: record.apiKey };
}

export async function authorizeDevice(userCode, userId) {
  const record = await DeviceAuth.findOne({ userCode });

  if (!record) throw new Error('invalid_user_code');
  if (record.expiresAt < new Date()) throw new Error('expired_code');
  if (record.status === 'authorized') throw new Error('already_authorized');

  const user = await User.findById(userId);
  if (!user) throw new Error('user_not_found');

  // reuse existing API key if the user already has one, else mint a new one
  let apiKey = user.apiKey;
  if (!apiKey) {
    apiKey = crypto.randomBytes(24).toString('hex');
    user.apiKey = apiKey;
    await user.save();
  }

  record.status = 'authorized';
  record.userId = userId;
  record.apiKey = apiKey;
  await record.save();

  return { success: true };
}
