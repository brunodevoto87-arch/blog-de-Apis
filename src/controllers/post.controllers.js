const prisma = require("../lib/prisma");

const getPosts = async (req, res) => {
    try {
        const posts = await prisma.post.findMany({
            where: { published: true },
            orderBy: { createdAt: "desc" },
            include: {
                author: {
                    select: { id: true, username: true },
                },
                _count: {
                    select: { comments: true },
                },
            },
        });

        return res.status(200).json(posts);
    } catch (error) {
        console.error("Error en getPosts", error);
        return res.status(500).json({ error: "Error interno del servidor" });
    }
};

const getPostById = async (req, res) => {
    try {
        const postId = Number(req.params.id);

        if (!Number.isInteger(postId) || postId <= 0) {
            return res.status(400).json({
                error: "El ID del post debe ser un numero valido",
            });
        }

        const post = await prisma.post.findUnique({
            where: { id: postId },
            include: {
                author: {
                    select: { id: true, username: true },
                },
                comments: {
                    orderBy: { createAt: "asc" },
                    include: {
                        author: {
                            select: { id: true, username: true },
                        },
                    },
                },
            },
        });

        if (!post) {
            return res.status(404).json({ error: "Post no encontrado" });
        }

        return res.status(200).json(post);
    } catch (error) {
        console.error("Error en getPostById", error);
        return res.status(500).json({ error: "Error interno del servidor" });
    }
};
const createPost = async (req, res) =>{
    try{
        const { title, content, published} = req.body;
        if (!title || !title.trim() || !content || !content.trim()){
            return res.status(400).json ({ error: "El titulo y el contenido son obligatorios"})
        }
        const authorId = req.user.userId ?? req.user.id;
        const post = await prisma.post.create({
            data: {
                title: title.trim(),
                content: content.trim(),
                published: Boolean(published),
                authorId,
            },
            include: {
                author: {
                    select: { id: true, username: true},
                },
            },
        });
        return res.status(201).json(post);
    }
    catch (error){
        console.error("Erroren createPost:", error);
        return res.status(500).json({error: "Error internodel servidor"});
    }
};

const updatePost = async (req, res) => {
    try {
        const postId = Number(req.params.id);
        if (!Number.isInteger(postId) || postId <= 0) {
            return res.status(400).json({ error: "El ID del post debe ser un numero valido" });
        }

        const post = await prisma.post.findUnique({
            where: { id: postId },
            select: { id: true, authorId: true },
        });
        if (!post) {
            return res.status(404).json({ error: "Post no encontrado" });
        }

        const userId = req.user.userId ?? req.user.id;
        if (post.authorId !== userId && req.user.role !== "ADMIN") {
            return res.status(403).json({ error: "No tienes permiso para modificar este post" });
        }

        const { title, content, published } = req.body;
        if (title !== undefined && (!title || !title.trim())) {
            return res.status(400).json({ error: "El titulo no puede estar vacio" });
        }
        if (content !== undefined && (!content || !content.trim())) {
            return res.status(400).json({ error: "El contenido no puede estar vacio" });
        }

        const data = {};
        if (title !== undefined) data.title = title.trim();
        if (content !== undefined) data.content = content.trim();
        if (published !== undefined) data.published = Boolean(published);

        if (Object.keys(data).length === 0) {
            return res.status(400).json({ error: "No se proporcionaron campos para actualizar" });
        }

        const updatedPost = await prisma.post.update({
            where: { id: postId },
            data,
            include: {
                author: {
                    select: { id: true, username: true },
                },
            },
        });
        return res.status(200).json(updatedPost);
    } catch (error) {
        console.error("Error en updatePost:", error);
        return res.status(500).json({ error: "Error interno del servidor" });
    }
};

const deletePost = async (req, res) => {
    try {
        const postId = Number(req.params.id);
        if (!Number.isInteger(postId) || postId <= 0) {
            return res.status(400).json({ error: "El ID del post debe ser un numero valido" });
        }

        const post = await prisma.post.findUnique({
            where: { id: postId },
            select: { id: true, authorId: true },
        });
        if (!post) {
            return res.status(404).json({ error: "Post no encontrado" });
        }

        const userId = req.user.userId ?? req.user.id;
        if (post.authorId !== userId && req.user.role !== "ADMIN") {
            return res.status(403).json({ error: "No tienes permiso para eliminar este post" });
        }

        await prisma.post.delete({ where: { id: postId } });
        return res.status(204).send();
    } catch (error) {
        console.error("Error en deletePost:", error);
        return res.status(500).json({ error: "Error interno del servidor" });
    }
};

module.exports = {
    getPosts,
    getPostById,
    createPost,
    updatePost,
    deletePost,
};