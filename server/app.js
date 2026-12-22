import express from 'express';
import { connect } from './db.js';
import users from './routes/users.js';
import shop from './routes/shop.js';
import jobs from './routes/jobs.js';

const app = express();
app.use(express.json({ limit: '100kb' }));
app.use(async (req, res, next) => { await connect(); next(); });
app.use('/api', users, shop, jobs);
app.use((err, req, res, next) => {
  const status = err.status || (err.code === 11000 ? 409 : ['ValidationError', 'CastError'].includes(err.name) ? 400 : 500);
  if (status === 500) console.error(err);
  res.status(status).json({ message: err.code === 11000 ? 'That record already exists' : status === 500 ? 'Server error' : err.message });
});
export default app;
