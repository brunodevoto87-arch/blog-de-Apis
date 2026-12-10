const express = require("express");
const router = express.Router();

const {deleteComment} = require("../controllers/comment.controller");
const { authenticateToken } = require("../middleware/auth.middleware");

router.delete("/:id", authenticateToken, deleteComment);

module.exports = router;