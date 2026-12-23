const bcrypt = require("bcryptjs");
const { User, Board, Task, Message, Comment, Activity } = require("./memoryModels");
const demoUsers = require("./demo-users.json");

// "YYYY-MM-DD" for a day counted from today, so the demo never looks out of date
function day(offset) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

async function addTasks(boardId, list, users) {
  const ids = {};
  for (const { title, about, status, priority, due, who, after = [] } of list) {
    const task = await Task.create({
      title,
      description: about,
      status,
      priority,
      dueDate: due === undefined ? "" : day(due),
      assignee: who ? users[who] : null,
      boardId,
      dependsOn: after.map((t) => ids[t]),
    });
    ids[title] = task._id;
  }
  return ids;
}

const ABOUT = {
  you: { role: "Event lead", bio: "Keeping the fest on schedule. Ask me about the venue and sponsors." },
  meera: { role: "Designer", bio: "Posters, social media and the budget sheet." },
  kabir: { role: "Logistics", bio: "Printing, permissions and anything that needs a trip to the office." },
};

module.exports = async function seed() {
  const id = {};
  for (const { key, name, email, password } of demoUsers) {
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 10), ...ABOUT[key] });
    id[key] = user._id;
  }

  const fest = await Board.create({
    title: "College fest planning",
    owner: id.you,
    members: [id.you, id.meera, id.kabir],
  });
  const festTasks = await addTasks(fest._id, [
    { title: "Fix the budget", who: "meera", status: "done", due: -4 },
    { title: "Book the auditorium", about: "Main auditorium, 9 am to 6 pm. The office needs a signed letter.", who: "you", status: "in-progress", priority: "high", due: 0, after: ["Fix the budget"] },
    { title: "Design the poster", about: "A3 size, college colours, with the date and the registration link.\nKeep space at the bottom for sponsor logos.", who: "meera", status: "in-progress", due: 1 },
    { title: "Print posters", who: "kabir", status: "todo", due: 5, after: ["Book the auditorium", "Design the poster"] },
    { title: "Call sponsors", who: "you", status: "todo", priority: "high", due: -1 },
    { title: "Open registrations", status: "todo", priority: "low", due: 9, after: ["Book the auditorium"] },
  ], id);

  const minutesAgo = (n) => new Date(Date.now() - n * 60000);
  for (const [sender, minutes, text] of [
    ["meera", 1500, "Budget is final, I've moved it to Done."],
    ["you", 1490, "Great, then we can book the auditorium."],
    ["kabir", 42, "The auditorium office closes at 5 today."],
    ["kabir", 41, "I can go now if someone sends me the letter."],
    ["meera", 12, "Sending the letter. Poster draft will be ready by tomorrow too."],
  ]) {
    await Message.create({ boardId: fest._id, sender: id[sender], text, createdAt: minutesAgo(minutes) });
  }

  const hoursAgo = (n) => minutesAgo(n * 60);
  for (const [author, title, hours, text] of [
    ["kabir", "Design the poster", 5, "Can we also make a square version for Instagram?"],
    ["meera", "Design the poster", 4, "Yes, I'll export both sizes."],
    ["meera", "Book the auditorium", 1, "The letter is signed, it's on your desk."],
  ]) {
    const taskId = festTasks[title];
    await Comment.create({ taskId, boardId: fest._id, author: id[author], text, createdAt: hoursAgo(hours) });
    await Task.findByIdAndUpdate(taskId, { $inc: { commentCount: 1 } });
  }

  for (const [actor, hours, type, title, value = ""] of [
    ["kabir", 50, "joined"],
    ["you", 49, "added", "Print posters"],
    ["you", 48, "assigned", "Print posters", "Kabir"],
    ["meera", 25, "moved", "Fix the budget", "done"],
    ["you", 24, "moved", "Book the auditorium", "in-progress"],
    ["kabir", 5, "commented", "Design the poster"],
    ["meera", 4, "commented", "Design the poster"],
    ["you", 3, "priority", "Call sponsors", "high"],
    ["meera", 1, "commented", "Book the auditorium"],
  ]) {
    await Activity.create({
      boardId: fest._id,
      actor: id[actor],
      type,
      taskId: festTasks[title] ?? null,
      taskTitle: title ?? "",
      value,
      createdAt: hoursAgo(hours),
    });
  }

  const site = await Board.create({ title: "Portfolio website", owner: id.you, members: [id.you] });
  await addTasks(site._id, [
    { title: "Choose a layout", status: "done" },
    { title: "Build the home page", status: "in-progress", after: ["Choose a layout"] },
    { title: "Put the site live", status: "todo", after: ["Build the home page"] },
  ], id);

  const hackathon = await Board.create({
    title: "Hackathon team",
    owner: id.meera,
    members: [id.meera, id.you],
  });
  await addTasks(hackathon._id, [
    { title: "Pick a problem statement", who: "meera", status: "in-progress" },
    { title: "Split the work", status: "todo", after: ["Pick a problem statement"] },
  ], id);

  await Board.create({
    title: "Goa trip",
    owner: id.kabir,
    members: [id.kabir],
    pendingInvites: [id.you],
  });
};
