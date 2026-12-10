const express = require("express");
const router = express.Router();

const {
    getPosts,
    getPostById,
    createPost,
    updatePost,
    deletePost,
} = require("../controllers/post.controllers");

const { authenticateToken } = require("../middleware/auth.middleware");

router.get("/", getPosts);
router.get("/:id", getPostById);
router.post("/", authenticateToken, createPost);
router.patch("/:id", authenticateToken, updatePost);
router.put("/:id", authenticateToken, updatePost);
router.delete("/:id", authenticateToken, deletePost);

module.exports = router; 
