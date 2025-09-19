"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createCrossfadeCurve = exports.linearToDb = exports.dbToLinear = exports.normalizeVolume = exports.getSlotColor = exports.getSlotDisplayName = exports.formatBpm = exports.formatTime = exports.scheduleAtBarBoundary = exports.calculateNextBarTime = exports.calculateBarPosition = exports.calculateBarDuration = void 0;
const audio_1 = require("../types/audio");
const calculateBarDuration = (bpm) => {
    // Calculate duration of one bar in milliseconds
    // 4/4 time signature, so 4 beats per bar
    const beatsPerMinute = bpm;
    const beatsPerBar = 4;
    const millisecondsPerMinute = 60 * 1000;
    return (beatsPerBar / beatsPerMinute) * millisecondsPerMinute;
};
exports.calculateBarDuration = calculateBarDuration;
const calculateBarPosition = (currentTime, bpm, startTime = 0) => {
    const barDuration = (0, exports.calculateBarDuration)(bpm);
    const elapsed = currentTime - startTime;
    return Math.floor(elapsed / barDuration);
};
exports.calculateBarPosition = calculateBarPosition;
const calculateNextBarTime = (currentTime, bpm, startTime = 0) => {
    const barDuration = (0, exports.calculateBarDuration)(bpm);
    const elapsed = currentTime - startTime;
    const currentBar = Math.floor(elapsed / barDuration);
    const nextBarStart = startTime + (currentBar + 1) * barDuration;
    return nextBarStart;
};
exports.calculateNextBarTime = calculateNextBarTime;
const scheduleAtBarBoundary = (targetBar, bpm, startTime = 0) => {
    const barDuration = (0, exports.calculateBarDuration)(bpm);
    return startTime + (targetBar * barDuration);
};
exports.scheduleAtBarBoundary = scheduleAtBarBoundary;
const formatTime = (milliseconds) => {
    const minutes = Math.floor(milliseconds / 60000);
    const seconds = Math.floor((milliseconds % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};
exports.formatTime = formatTime;
const formatBpm = (bpm) => {
    return `${Math.round(bpm)} BPM`;
};
exports.formatBpm = formatBpm;
const getSlotDisplayName = (slot) => {
    switch (slot) {
        case audio_1.AudioSlot.DRUMS:
            return 'Drums';
        case audio_1.AudioSlot.BASS:
            return 'Bass';
        case audio_1.AudioSlot.MELODY:
            return 'Melody';
        case audio_1.AudioSlot.SFX:
            return 'Effects';
        default:
            return 'Unknown';
    }
};
exports.getSlotDisplayName = getSlotDisplayName;
const getSlotColor = (slot) => {
    switch (slot) {
        case audio_1.AudioSlot.DRUMS:
            return '#ef4444'; // red
        case audio_1.AudioSlot.BASS:
            return '#3b82f6'; // blue
        case audio_1.AudioSlot.MELODY:
            return '#10b981'; // emerald
        case audio_1.AudioSlot.SFX:
            return '#f59e0b'; // amber
        default:
            return '#6b7280'; // gray
    }
};
exports.getSlotColor = getSlotColor;
const normalizeVolume = (volume) => {
    return Math.max(0, Math.min(1, volume));
};
exports.normalizeVolume = normalizeVolume;
const dbToLinear = (db) => {
    return Math.pow(10, db / 20);
};
exports.dbToLinear = dbToLinear;
const linearToDb = (linear) => {
    return 20 * Math.log10(Math.max(0.001, linear));
};
exports.linearToDb = linearToDb;
const createCrossfadeCurve = (type, samples) => {
    const curve = new Float32Array(samples);
    for (let i = 0; i < samples; i++) {
        const x = i / (samples - 1);
        switch (type) {
            case 'linear':
                curve[i] = x;
                break;
            case 'exponential':
                curve[i] = x * x;
                break;
            case 'logarithmic':
                curve[i] = Math.sqrt(x);
                break;
        }
    }
    return curve;
};
exports.createCrossfadeCurve = createCrossfadeCurve;
