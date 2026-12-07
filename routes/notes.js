const express = require("express");
const Note = require("../models/Note");
const { verifyToken, authorizeRoles } = require("../middleware/auth");
const eventBus = require("../utils/eventBus");

const router = express.Router();

// Protect all /api/notes routes
router.use(verifyToken);

// POST /api/notes - Create a note
router.post("/", async (req, res) => {
  try {
    const { title, content } = req.body;
    const note = await Note.create({
      title,
      content,
      owner: req.user.id,
    });

    eventBus.emit("noteCreated", { owner: req.user.username, title: note.title });
    res.status(201).json(note);
  } catch (err) {
    res.status(400).json({ message: "Failed to create note", error: err.message });
  }
});

// GET /api/notes - Get logged-in user's notes
router.get("/", async (req, res) => {
  try {
    const notes = await Note.find({ owner: req.user.id }).select("-__v");
    res.status(200).json(notes);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch notes" });
  }
});

// PUT /api/notes/:id - Update a note
router.put("/:id", async (req, res) => {
  try {
    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.id },
      { title: req.body.title, content: req.body.content },
      { new: true }
    );
    if (!note) return res.status(404).json({ message: "Note not found" });
    res.status(200).json(note);
  } catch (err) {
    res.status(400).json({ message: "Failed to update note" });
  }
});

// DELETE /api/notes/:id - Delete a note
router.delete("/:id", async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.id,
    });
    if (!note) return res.status(404).json({ message: "Note not found" });
    res.status(200).json({ message: "Note deleted" });
  } catch (err) {
    res.status(400).json({ message: "Failed to delete note" });
  }
});

// GET /api/notes/admin/all - Example RBAC route (admin only)
router.get("/admin/all", authorizeRoles("admin"), async (req, res) => {
  const allNotes = await Note.find().select("-__v");
  res.status(200).json(allNotes);
});

module.exports = router;
