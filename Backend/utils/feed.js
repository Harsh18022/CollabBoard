const { isValidObjectId } = require("mongoose");

const PAGE_SIZE = 50;
const MAX_LENGTH = 2000;

// Shapes a stored message, comment or activity for the browser, with only the
// id and name of the person behind it
const toClient = (row, personField) => {
  const { __v, updatedAt, ...rest } = row.toObject();
  const person = row[personField];
  return { ...rest, [personField]: person && { _id: person._id, name: person.name } };
};

// The newest page, oldest first. `before` is the id of the first row already shown
async function loadPage(Model, filter, personField, before) {
  const query = { ...filter };
  if (typeof before === "string" && isValidObjectId(before)) query._id = { $lt: before };

  // One extra row tells us whether there is another page
  const rows = await Model.find(query)
    .sort({ _id: -1 })
    .limit(PAGE_SIZE + 1)
    .populate(personField, "name");

  return {
    items: rows.slice(0, PAGE_SIZE).reverse().map((row) => toClient(row, personField)),
    hasMore: rows.length > PAGE_SIZE,
  };
}

async function createItem(Model, data, personField) {
  const created = await Model.create(data);
  return toClient(await created.populate(personField, "name"), personField);
}

// Returns { text } or { error } for something a person typed
function readText(value, emptyMessage) {
  const text = typeof value === "string" ? value.trim() : "";
  if (!text) return { error: emptyMessage };
  if (text.length > MAX_LENGTH) return { error: `Keep it under ${MAX_LENGTH} characters` };
  return { text };
}

module.exports = { loadPage, createItem, readText };
