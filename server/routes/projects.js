const router = require('express').Router();
const { Project, Task, User } = require('../models');
const auth = require('../middleware/auth');

router.use(auth);

const stats = (tasks) => {
  const total = tasks.length;
  const done = tasks.filter((t) => t.status === 'Done').length;
  return { total, done, progress: total ? Math.round((done / total) * 100) : 0 };
};

// load project and verify the current user is owner or member
async function getProject(req, res, next) {
  const p = await Project.findById(req.params.id).catch(() => null);
  if (!p) return res.status(404).json({ message: 'Project not found' });
  const uid = String(req.userId);
  if (String(p.owner) !== uid && !p.members.some((m) => String(m) === uid))
    return res.status(403).json({ message: 'Access denied' });
  req.project = p;
  next();
}
const ownerOnly = (req, res, next) =>
  String(req.project.owner) === String(req.userId)
    ? next()
    : res.status(403).json({ message: 'Only the project owner can do this' });

// list my projects with progress
router.get('/', async (req, res) => {
  const projects = await Project.find({ $or: [{ owner: req.userId }, { members: req.userId }] })
    .sort('-createdAt').lean();
  const tasks = await Task.find({ project: { $in: projects.map((p) => p._id) } }).lean();
  res.json(projects.map((p) => ({
    ...p, ...stats(tasks.filter((t) => String(t.project) === String(p._id))),
  })));
});

router.post('/', async (req, res) => {
  const { name, description, deadline } = req.body;
  if (!name) return res.status(400).json({ message: 'Project name is required' });
  const p = await Project.create({ name, description, deadline: deadline || undefined, owner: req.userId });
  res.status(201).json(p);
});

// project details + team + tasks
router.get('/:id', getProject, async (req, res) => {
  const p = await req.project.populate([
    { path: 'owner', select: 'name email' },
    { path: 'members', select: 'name email' },
  ]);
  const tasks = await Task.find({ project: p._id }).populate('assignee', 'name').sort('dueDate').lean();
  res.json({ project: p, tasks, ...stats(tasks), isOwner: String(p.owner._id) === String(req.userId) });
});

router.put('/:id', getProject, ownerOnly, async (req, res) => {
  const { name, description, deadline } = req.body;
  Object.assign(req.project, { name: name ?? req.project.name, description: description ?? req.project.description, deadline: deadline || undefined });
  await req.project.save();
  res.json(req.project);
});

router.delete('/:id', getProject, ownerOnly, async (req, res) => {
  await Task.deleteMany({ project: req.project._id });
  await req.project.deleteOne();
  res.json({ message: 'Project deleted' });
});

// add a team member by email
router.post('/:id/members', getProject, ownerOnly, async (req, res) => {
  const u = await User.findOne({ email: (req.body.email || '').toLowerCase() });
  if (!u) return res.status(404).json({ message: 'No registered user with that email' });
  if (String(u._id) !== String(req.project.owner) && !req.project.members.includes(u._id)) {
    req.project.members.push(u._id);
    await req.project.save();
  }
  res.json({ message: 'Member added' });
});

// ---- tasks ----
const isTeam = (p, id) =>
  String(p.owner) === String(id) || p.members.some((m) => String(m) === String(id));

router.post('/:id/tasks', getProject, async (req, res) => {
  const { title, description, assignee, dueDate, priority } = req.body;
  if (!title) return res.status(400).json({ message: 'Task title is required' });
  if (assignee && !isTeam(req.project, assignee))
    return res.status(400).json({ message: 'Assignee must be a project member' });
  const t = await Task.create({
    project: req.project._id, title, description,
    assignee: assignee || null, dueDate: dueDate || undefined, priority,
  });
  res.status(201).json(t);
});

router.put('/:id/tasks/:taskId', getProject, async (req, res) => {
  const t = await Task.findOne({ _id: req.params.taskId, project: req.project._id });
  if (!t) return res.status(404).json({ message: 'Task not found' });
  const { title, description, assignee, dueDate, priority, status } = req.body;
  if (assignee && !isTeam(req.project, assignee))
    return res.status(400).json({ message: 'Assignee must be a project member' });
  if (title !== undefined) t.title = title;
  if (description !== undefined) t.description = description;
  if (assignee !== undefined) t.assignee = assignee || null;
  if (dueDate !== undefined) t.dueDate = dueDate || undefined;
  if (priority) t.priority = priority;
  if (status) t.status = status;
  await t.save();
  res.json(t);
});

router.delete('/:id/tasks/:taskId', getProject, async (req, res) => {
  await Task.deleteOne({ _id: req.params.taskId, project: req.project._id });
  res.json({ message: 'Task deleted' });
});

module.exports = router;
