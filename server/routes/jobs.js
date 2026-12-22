import { Router } from 'express';
import { Job, Application } from '../models.js';
import { auth, fail, pick, search } from '../auth.js';
const r = Router();
const fields = ['title', 'company', 'location', 'salary', 'description'];
const owned = async req => {
  const job = await Job.findById(req.params.id) || fail(404, 'Job not found');
  if (req.user.role !== 'admin' && !job.employer.equals(req.user._id)) fail(403, 'This is not your job listing');
  return job;
};

r.get('/jobs', async (req, res) => res.json(await Job.find(search(req.query.q, ['title', 'company', 'location'])).sort('-createdAt')));
r.get('/my-jobs', auth('employer'), async (req, res) => res.json(await Job.find({ employer: req.user._id })));
r.post('/jobs', auth('employer'), async (req, res) =>
  res.status(201).json(await Job.create({ ...pick(req.body, fields), employer: req.user._id })));
r.put('/jobs/:id', auth('employer', 'admin'), async (req, res) => {
  const job = await owned(req);
  job.set(pick(req.body, fields));
  res.json(await job.save());
});
r.delete('/jobs/:id', auth('employer', 'admin'), async (req, res) => {
  const job = await owned(req);
  await Application.deleteMany({ job: job._id });
  await job.deleteOne();
  res.json({});
});
r.post('/jobs/:id/apply', auth('jobseeker'), async (req, res) => {
  if (!await Job.exists({ _id: req.params.id })) fail(404, 'Job not found');
  res.status(201).json(await Application.create({ ...pick(req.body, ['resume', 'coverLetter']), job: req.params.id, seeker: req.user._id }));
});
r.get('/applications', auth('jobseeker', 'employer'), async (req, res) => {
  const filter = req.user.role === 'jobseeker' ? { seeker: req.user._id }
    : { job: { $in: await Job.find({ employer: req.user._id }).distinct('_id') } };
  res.json(await Application.find(filter).populate('job', 'title company').populate('seeker', 'name email'));
});
r.put('/applications/:id', auth('employer'), async (req, res) => {
  const application = await Application.findById(req.params.id).populate('job') || fail(404, 'Application not found');
  if (!application.job?.employer.equals(req.user._id)) fail(403, 'Not your applicant');
  application.status = req.body?.status;
  res.json(await application.save());
});
export default r;
