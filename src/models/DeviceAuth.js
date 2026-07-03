import mongoose from 'mongoose';

const deviceAuthSchema = new mongoose.Schema({
    deviceCode: { type: String, required: true, unique: true },
    userCode: { type: String, required: true, unique: true },
    status: {
    type: String,
    enum: ['pending', 'authorized', 'expired'],
    default: 'pending'
    },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    apiKey: { type: String, default: null },
    expiresAt: { type: Date, required: true },
    createdAt: { type: Date, default: Date.now }
});

deviceAuthSchema.index({expiresAt:1},{expireAfterSeconds:0});

export default mongoose.model('DeviceAuth', deviceAuthSchema);
