const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const prisma = require("../lib/prisma");

async function register(req, res){
    try{
        const { username, email, password} = req.body;
        if (!username || !email || !password){
            return res.status(400).json({ error: "Faltan campos obligatorios"});
        }

        const existingUser = await prisma.user.findFirst({ 
            where: {
                OR: [{ email}, {username}],
            },
        });
        if (existingUser){
            return res.status(409).json ({ error: "El email o nombre de usuario ya esta creado"})
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await prisma.user.create({
            data: {
                username,
                email,
                password: hashedPassword,
            },
            select:{
                id: true,
                username: true,
                email: true,
                role: true,
                createdAt: true,
            },
        });
        return res.status(201).json({ user});
    }
    catch(error){
        console.error("Error en register:", error);
        return res.status(500).json({error: "Error interno del servidor"});
    }
}

async function login(req, res){
    try{
        const{email, password} = req.body;
        if(!email || !password){
            return res.status(400).json({error:"Email y contraseña requeridos"});
        }
        const user = await prisma.user.findUnique({
            where: {email},
        });
        if(!user){
            return res.status(401).json({ error: "Credenciales invalidas"});
        }
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword){
            return res.status(401).json({error:"Credenciales invalidas"});
        }
        const token = jwt.sign({
            id: user.id,
            username: user.username,
            role: user.role,
        },
        process.env.JWT_SECRET,
        {expiresIn: "7d"}
    );
    return res.json({
        token,
        user:{
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
        },
    });
}
catch(error){
    console.error("Error en login:", error);
    return res.status(500).json("Error interno del servidor");
 }
}
module.exports = {register, login};