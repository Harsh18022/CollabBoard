// In-memory replacements for the Mongoose models, covering only the calls the
// routes make. Nothing here connects to a database.
const { Types } = require("mongoose");

const same = (a, b) => String(a) === String(b);
const toId = (value) => new Types.ObjectId(String(value));

// Like a Mongoose id array: includes() compares by value
class IdList extends Array {
  includes(id) {
    return this.some((item) => same(item, id));
  }
}
const toIds = (values = []) => IdList.from(values, toId);

const users = [];
let boards = [];
let tasks = [];

const User = {
  async findOne({ email }) {
    return users.find((u) => u.email === String(email).toLowerCase()) ?? null;
  },
  async findById(id) {
    return users.find((u) => same(u._id, id)) ?? null;
  },
  async findByIdAndUpdate(id, changes) {
    // A new object, so a copy read earlier keeps the old values as with a database
    const index = users.findIndex((u) => same(u._id, id));
    users[index] = { ...users[index], ...changes };
    return users[index];
  },
  async create({ name, email, password, role = "", bio = "" }) {
    const user = { _id: new Types.ObjectId(), name, email: email.toLowerCase(), password, role, bio, photo: "" };
    users.push(user);
    return user;
  },
};

const publicUser = (id) => {
  const { _id, name, email, role, bio, photo } = users.find((u) => same(u._id, id));
  return { _id, name, email, role, bio, photo };
};

const populate = (board, field) => ({
  ...board,
  [field]: Array.isArray(board[field]) ? Array.from(board[field], publicUser) : publicUser(board[field]),
});

// Awaitable result that also supports .populate(field)
const query = (result) => {
  const promise = Promise.resolve(result);
  promise.populate = async (field) =>
    Array.isArray(result) ? result.map((b) => populate(b, field)) : result && populate(result, field);
  return promise;
};

const Board = {
  find(filter) {
    const [[field, userId]] = Object.entries(filter);
    return query(boards.filter((b) => b[field].includes(userId)));
  },
  findById: (id) => query(boards.find((b) => same(b._id, id)) ?? null),
  async create({ title, owner, members, pendingInvites }) {
    const board = {
      _id: new Types.ObjectId(),
      title,
      owner: toId(owner),
      members: toIds(members),
      pendingInvites: toIds(pendingInvites),
      async save() {},
    };
    boards.push(board);
    return board;
  },
  async findByIdAndDelete(id) {
    boards = boards.filter((b) => !same(b._id, id));
  },
};

const findTask = (id) => tasks.find((t) => same(t._id, id)) ?? null;

const Task = {
  find: async ({ boardId }) => tasks.filter((t) => same(t.boardId, boardId)),
  findById: async (id) => findTask(id),
  async create({ _id = new Types.ObjectId(), title, description = "", status = "todo", priority = "medium", dueDate = "", assignee = null, boardId, dependsOn }) {
    const task = {
      _id,
      title,
      description,
      status,
      priority,
      dueDate,
      commentCount: 0,
      assignee: assignee && toId(assignee),
      boardId: toId(boardId),
      dependsOn: toIds(dependsOn),
      toObject() {
        const { toObject, ...plain } = this;
        return plain;
      },
    };
    tasks.push(task);
    return task;
  },
  async findByIdAndUpdate(id, changes) {
    const task = findTask(id);
    for (const field of ["title", "description", "status", "priority", "dueDate"]) {
      if (field in changes) task[field] = changes[field];
    }
    if ("assignee" in changes) task.assignee = changes.assignee && toId(changes.assignee);
    if (changes.$inc) task.commentCount += changes.$inc.commentCount;
    if (changes.dependsOn) task.dependsOn = toIds(changes.dependsOn);
    return task;
  },
  async findByIdAndDelete(id) {
    const task = findTask(id);
    tasks = tasks.filter((t) => t !== task);
    return task;
  },
  insertMany: (list) => Promise.all(list.map((task) => Task.create(task))),
  async updateMany({ boardId, assignee }, changes) {
    for (const task of tasks) {
      if (same(task.boardId, boardId) && same(task.assignee, assignee)) Object.assign(task, changes);
    }
  },
  async deleteMany({ boardId }) {
    tasks = tasks.filter((t) => !same(t.boardId, boardId));
  },
};

// Messages, comments and activity: rows added over time and read newest first
function feedModel(defaults = {}) {
  let rows = [];
  const matches = (row, filter) =>
    Object.entries(filter).every(([field, value]) =>
      field === "_id" ? String(row._id) < String(value.$lt) : same(row[field], value)
    );
  const withPerson = (row, field) => {
    const plain = { ...row, [field]: publicUser(row[field]) };
    return { ...plain, toObject: () => plain };
  };

  return {
    find(filter) {
      let found = rows.filter((row) => matches(row, filter));
      const chain = {
        // The routes only ever ask for newest first
        sort() {
          found = found.toReversed();
          return chain;
        },
        limit(count) {
          found = found.slice(0, count);
          return chain;
        },
        populate: async (field) => found.map((row) => withPerson(row, field)),
      };
      return chain;
    },
    async create(data) {
      const row = { _id: new Types.ObjectId(), ...defaults, createdAt: new Date(), ...data };
      rows.push(row);
      return { populate: async (field) => withPerson(row, field) };
    },
    async deleteMany(filter) {
      rows = rows.filter((row) => !matches(row, filter));
    },
  };
}

const usage = new Map();

const AiUsage = {
  async findOneAndUpdate({ key }, { $inc }) {
    usage.set(key, (usage.get(key) ?? 0) + $inc.count);
    return { key, count: usage.get(key) };
  },
};

const photos = new Map();

const Photo = {
  findOne: async ({ key }) => photos.get(key) ?? null,
  create: async (photo) => photos.set(photo.key, photo),
  deleteOne: async ({ key }) => photos.delete(key),
};

const Message = feedModel();
const Comment = feedModel();
const Activity = feedModel({ taskId: null, taskTitle: "", value: "" });

module.exports = { User, Board, Task, Message, Comment, Activity, Photo, AiUsage };
