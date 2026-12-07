const EventEmitter = require("events");
const eventBus = new EventEmitter();

eventBus.on("userRegistered", (username) => {
  console.log(`[event] New user registered: ${username}`);
});

eventBus.on("noteCreated", ({ owner, title }) => {
  console.log(`[event] Note "${title}" created by ${owner}`);
});

module.exports = eventBus;
