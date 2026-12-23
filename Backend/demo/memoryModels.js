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
  async create({ name, email, password }) {
    const user = { _id: new Types.ObjectId(), name, email: email.toLowerCase(), password };
    users.push(user);
    return user;
  },
};

const publicUser = (id) => {
  const { _id, name, email } = users.find((u) => same(u._id, id));
  return { _id, name, email, toString: () => String(_id) };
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
  async create({ title, description = "", status = "todo", priority = "medium", dueDate = "", boardId, dependsOn }) {
    const task = {
      _id: new Types.ObjectId(),
      title,
      description,
      status,
      priority,
      dueDate,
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
    if (changes.dependsOn) task.dependsOn = toIds(changes.dependsOn);
    return task;
  },
  async findByIdAndDelete(id) {
    const task = findTask(id);
    tasks = tasks.filter((t) => t !== task);
    return task;
  },
  async deleteMany({ boardId }) {
    tasks = tasks.filter((t) => !same(t.boardId, boardId));
  },
};

module.exports = { User, Board, Task };
