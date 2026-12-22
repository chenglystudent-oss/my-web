import mongoose from 'mongoose';
let conn;
export const connect = () => conn ||= mongoose.connect(process.env.MONGODB_URI).catch(e => { conn = null; throw e; });
