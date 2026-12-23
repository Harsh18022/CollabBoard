const bcrypt = require("bcryptjs");
const { User, Board, Task } = require("./memoryModels");
const demoUsers = require("./demo-users.json");

// "YYYY-MM-DD" for a day counted from today, so the demo never looks out of date
function day(offset) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

async function addTasks(boardId, list) {
  const ids = {};
  for (const { title, status, priority, due, after = [] } of list) {
    const task = await Task.create({
      title,
      status,
      priority,
      dueDate: due === undefined ? "" : day(due),
      boardId,
      dependsOn: after.map((t) => ids[t]),
    });
    ids[title] = task._id;
  }
}

module.exports = async function seed() {
  const id = {};
  for (const { key, name, email, password } of demoUsers) {
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
    id[key] = user._id;
  }

  const fest = await Board.create({
    title: "College fest planning",
    owner: id.you,
    members: [id.you, id.meera, id.kabir],
  });
  await addTasks(fest._id, [
    { title: "Fix the budget", status: "done", due: -4 },
    { title: "Book the auditorium", status: "in-progress", priority: "high", due: 0, after: ["Fix the budget"] },
    { title: "Design the poster", status: "in-progress", due: 1 },
    { title: "Print posters", status: "todo", due: 5, after: ["Book the auditorium", "Design the poster"] },
    { title: "Call sponsors", status: "todo", priority: "high", due: -1 },
    { title: "Open registrations", status: "todo", priority: "low", due: 9, after: ["Book the auditorium"] },
  ]);

  const site = await Board.create({ title: "Portfolio website", owner: id.you, members: [id.you] });
  await addTasks(site._id, [
    { title: "Choose a layout", status: "done" },
    { title: "Build the home page", status: "in-progress", after: ["Choose a layout"] },
    { title: "Put the site live", status: "todo", after: ["Build the home page"] },
  ]);

  const hackathon = await Board.create({
    title: "Hackathon team",
    owner: id.meera,
    members: [id.meera, id.you],
  });
  await addTasks(hackathon._id, [
    { title: "Pick a problem statement", status: "in-progress" },
    { title: "Split the work", status: "todo", after: ["Pick a problem statement"] },
  ]);

  await Board.create({
    title: "Goa trip",
    owner: id.kabir,
    members: [id.kabir],
    pendingInvites: [id.you],
  });
};
