const express = require("express");
const router = express.Router({ mergeParams: true});

const {
    getCommentsByPost,
    createComment,
} = require("../controllers/comment.controller");
const { authenticateToken } = require("../middleware/auth.middleware");

router.get("/", getCommentsByPost);
router.post("/", authenticateToken, createComment);

module.exports = router;