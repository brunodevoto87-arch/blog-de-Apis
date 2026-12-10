const prisma = require("../lib/prisma");
const getCommentsByPost = async (req, res) =>{
    try{
        const postId = Number(req.params.postId);
        if (!Number.isInteger(postId) || postId <= 0){
            return res.status(400).json({ error: "EL ID del post debe ser un numero valido"});
        }
        const post = await prisma.post.findUnique({
            where: {id: postId},
            select: {id: true},
        });
        if (!post){
            return res.status(404).json({error: "Post no encontrado"});
        }
        const comments = await prisma.comment.findMany({
            where: {postId},
            orderBy: {createAt: "asc"},
            include:{
                author: {
                    select: {id: true, username: true},
                },
            },
        });
        return res.status(200).json(comments);
    }
    catch (error){
        console.error("Error en getCommentByPost", error);
        return res.status(500).json({error: "Error interno del servidor"});
    }
};

const createComment = async (req, res)=>{
    try {
        const postId = Number(req.params.postId);
        const { content} = req.body;

        if (!Number.isInteger(postId) || postId <= 0){
            return res.status(400).json({error: "El ID del post debe ser un numero valido"});
        }

        if(!content || !content.trim()){
            return res.status(400).json({ error: "El contenido del comentario es obligatorio"});
        }
        const post = await prisma.post.findUnique({
            where: {id: postId},
            select: {id: true}
        });
        if(!post){
            return res.status(404).json({ error: "Post no encontrado"});
        }
        const authorId = req.user.userId ?? req.user.id;
        
        const comment = await prisma.comment.create({
            data: {
                content: content.trim(),
                postId,
                authorId,
            },
            include: {
                author: {
                    select: { id: true, username: true},
                },
            },
        });
        return res.status(201).json(comment);
    }
    catch (error){
        console.error("Error en createComment:", error);
        return res.status(500).json({ error: "Error interno del servidor"});
    }
}

const updatePost = async (req, res) =>{
    try{
        const postId = Number(req.params.id);
        if (!Number.isInteger(postId) || postId <= 0) {
            return res.status(400).json({ error: "El ID del post debe ser un numero valido"});
            }
         const post = await prisma.post.findUnique({
            where: { id: postId},
        });
        if (!post){
            return res.status(404).json({ error: "Post no encontrado"});
        }
        const currentUserId = req.user.userId ?? req.user.id;
        const isOwner = post.authorId === currentUserId;
        const isAdmin = req.user.role === "ADMIN";

        if (!isOwner && !isAdmin){
            return res.status(403).json({ error: "No tenes permiso para editar este post"});
        }
        const {title, content, published} = req.body;
        const dataToUpdate = {};
        if (title !== undefined){
            if (!String(title).trim()){
                return res.status(400).json({error: "El titulo no puede estar vacio"});
            }
            dataToUpdate.title = String(title).trim();
        }
        if(published !== undefined){
            if(typeof published !== "boolean"){
                return res.status(400).json({ error: "published debe ser booleano (true o false"});
            }
            dataToUpdate.published = published;
        }
        if (Object.keys(dataToUpdate).length === 0){
            return res.status(400).json({error: "Envia al menos un campo para actualizar"});
        }
        const updatePost = await prisma.post.update({
            where: {id: postId},
            data: dataToUpdate,
            include: {
                author: {
                    select: {id: true, username: true},
                },
            },
        });
        return res.status(200).json(updatePost);
    }
    catch (error){
        console.error("Error en updatePost:", error);
        return res.status(500).json({error: "Error interno del servidor"})
    }
};

const deletePost = async (req, res)=>{
    try{
        const postId = Number(req.params.id);
        if (!Number.isInteger(postId) || postId <= 0){
            return res.status(400).json({ error: "El ID del post debe ser un numero valido"});
        }
        const post = await prisma.post.findUnique({
            where: { id: postId},
            select: {id: true, authorId: true},
        });
        if(!post){
            return res.status(404).json({ error: "Post no encontrado"});
        }
        const currentUserId = req.user.userId ?? req.user.id;
        const isOwner = post.authorId === currentUserId;
        const isAdmin = req.user.role === "ADMIN";

        if (!isOwner && !isAdmin){
            return res.status(403).json({error: "No tenes permiso para eliminar este post"});
        }
        await prisma.post.delete({
            where: {id: postId},
        });
        return res.status(200).json({message: "Post eliminado correctamente"});
    }
    catch (error){
        console.error("Error en deletePost:", error);
        return res.status(500).json({ error: "Error interno del servidor"});
    }
};

const deleteComment = async (req, res) =>{
    try{
        const commentId = Number(req.params.id);
        if (!Number.isInteger(commentId) || commentId <= 0){
            return res.status(400).json({error: "EL ID del comentario debe ser un numero valido"});
        }
        const comment = await prisma.comment.findUnique({
            where: {id: commentId},
            select: {id: true, authorId: true},
        });
        if (!comment){
            return res.status(404).json({error: "Comentario no encontrado"});
        }
        const currentUserId = req.user.userId ?? req.user.id;
        const isOwner = comment.authorId === currentUserId;
        const isAdmin = req.user.role === "ADMIN";

        if(!isOwner && !isAdmin){
            return res.status(403).json({error: "No tenes permiso para eliminar este comentario"});
        }
        await prisma.comment.delete({
            where: {id: commentId},
        });
        return res.status(200).json({ message: "Comentario eliminado correctamente"});
    }
    catch (error){
        console.error("Error en deleteComment:", error);
        return res.status(500).json({error: "Error interno del servidor"});
    }
};

module.exports = {
    getCommentsByPost,
    createComment,
    updatePost,
    deletePost,
    deleteComment,
};

