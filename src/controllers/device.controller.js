import * as deviceService from '../services/device.service.js';

export const startDevice = async (req, res) => {
  try {
    const result = await deviceService.startDeviceAuth();
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'server_error', message: err.message });
  }
};

export const pollDevice = async (req, res) => {
  try {
    const { deviceCode } = req.body;
    if (!deviceCode) return res.status(400).json({ error: 'missing_device_code' });

    const result = await deviceService.pollDeviceAuth(deviceCode);
    if (result.status === 'error') return res.status(400).json({ error: result.error });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'server_error', message: err.message });
  }
};

export const authorizeDevice = async (req, res) => {
  try {
    const { userCode } = req.body;
    const userId = req.user.id; // populated by auth.middleware.js (dashboard JWT)

    if (!userCode) return res.status(400).json({ error: 'missing_user_code' });

    await deviceService.authorizeDevice(userCode, userId);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};