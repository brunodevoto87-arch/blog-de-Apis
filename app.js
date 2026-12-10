require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({extended: true}));

app.get("/", (req,res)=>{
    res.json({ message: "API del Blog funcionando correctamente"});
});

const commentRoutes = require("./src/routes/comment.routes");
app.use("/api/posts/:postId/comments", commentRoutes);

const authRoutes = require("./src/routes/auth.routes");
app.use("/api/auth", authRoutes);
const postRoutes = require("./src/routes/post.routes");
app.use("/api/posts", postRoutes);

const commentItemRoutes = require("./src/routes/comment-item.routes");
app.use("/api/comments", commentItemRoutes);

app.listen(PORT, ()=>{
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});