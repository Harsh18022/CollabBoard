const bcrypt = require("bcryptjs");
const { User, Board, Task } = require("./memoryModels");
const demoUsers = require("./demo-users.json");

async function addTasks(boardId, list) {
  const ids = {};
  for (const { title, status, after = [] } of list) {
    const task = await Task.create({ title, status, boardId, dependsOn: after.map((t) => ids[t]) });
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
    { title: "Fix the budget", status: "done" },
    { title: "Book the auditorium", status: "in-progress", after: ["Fix the budget"] },
    { title: "Design the poster", status: "in-progress" },
    { title: "Print posters", status: "todo", after: ["Book the auditorium", "Design the poster"] },
    { title: "Call sponsors", status: "todo" },
    { title: "Open registrations", status: "todo", after: ["Book the auditorium"] },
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
