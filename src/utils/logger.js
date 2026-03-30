/**
 * Simple Logger Utility
 * In a real-world scenario, you might replace this with Winston or Pino.
 */

const info = (message, meta = {}) => {
    console.log(`[INFO] ${new Date().toISOString()} - ${message}`, Object.keys(meta).length ? meta : '');
};

const warn = (message, meta = {}) => {
    console.warn(`[WARN] ${new Date().toISOString()} - ${message}`, Object.keys(meta).length ? meta : '');
};

const error = (message, meta = {}) => {
    console.error(`[ERROR] ${new Date().toISOString()} - ${message}`, Object.keys(meta).length ? meta : '');
};

export default {
    info,
    warn,
    error
};
