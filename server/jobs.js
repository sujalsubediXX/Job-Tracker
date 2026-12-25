// Put next to your other route files, then in server.js:
//   app.use('/jobs', require('./jobs'));
// Env vars on Render: MONGO_URI (Atlas URL), JOBS_KEY (any long random text)
const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');

const router = express.Router();
let client;
const jobs = () => {
  client ||= new MongoClient(process.env.MONGO_URI);
  return client.db('jobtracker').collection('applications');
};
const FIELDS = ['company', 'position', 'appliedOn', 'status', 'location', 'link', 'details'];
const clean = (body = {}) => Object.fromEntries(FIELDS.map((f) => [f, String(body[f] ?? '')]));
const wrap = (fn) => (req, res) => fn(req, res).catch((e) => {
  console.error(e);
  res.status(500).json({ error: 'Database error' });
});

router.use(express.json());
router.use((req, res, next) =>
  process.env.JOBS_KEY && req.get('x-api-key') === process.env.JOBS_KEY
    ? next() : res.status(401).json({ error: 'Wrong key' }));

router.get('/', wrap(async (req, res) =>
  res.json(await jobs().find().sort({ appliedOn: -1 }).toArray())));
router.post('/', wrap(async (req, res) => {
  await jobs().insertOne(clean(req.body));
  res.json({ ok: true });
}));
router.put('/:id', wrap(async (req, res) => {
  await jobs().updateOne({ _id: new ObjectId(req.params.id) }, { $set: clean(req.body) });
  res.json({ ok: true });
}));
router.delete('/:id', wrap(async (req, res) => {
  await jobs().deleteOne({ _id: new ObjectId(req.params.id) });
  res.json({ ok: true });
}));

module.exports = router;
