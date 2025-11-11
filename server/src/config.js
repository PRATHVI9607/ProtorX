import 'dotenv/config';

export const PORT = process.env.PORT || 8080;
export const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';
export const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';
