import { Router } from "express";
import dotenv from "dotenv";
import { ObjectId } from "mongodb";
import { getDB } from "../mongodb";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

type User = {
    _id?: ObjectId;
    username: string;
    email: string;
    passwordHash: string;
    createdAt: Date;
};

dotenv.config();

const SECRET = process.env.SECRET;
const router = Router();
const coleccion = () => getDB().collection<User>("Usuarios");

router.post("/register", async(req, res) => {
    try {
        const {username, email, password} = req.body;
        const createdAt = new Date();

        if (!username || !email || !password) {
            return res.status(400).json({error: "Invalid JSON body"});
        }

        const users = coleccion();
        const existingUsername = await users.findOne({username});

        if(existingUsername){
            return res.status(409).json({error: "Ya existe ese nombre de usuario"});
        }

        const existingEmail = await users.findOne({email});

        if(existingEmail){
            return res.status(409).json({error: "Ya existe ese email"});
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const result = await users.insertOne({username, email, passwordHash, createdAt})
        return res.status(201).json({
            message: "User created",
            id: result.insertedId
        });
    } catch (err) {
        return res.status(500).json({error: "Error al crear el usuario"});
    }
});

router.post("/login", async(req, res)=>{
    try {
        const {email,password} = req.body;

        if (!email || !password) {
            return res.status(400).json({error: "Invalid JSON body"});
        }

        const users = coleccion();
        const user = await users.findOne({email});

        if(!user){
            return res.status(404).json({error: "No existe ningun usuario con ese email"});
        }

        const passwordMatches = await bcrypt.compare(password, user.passwordHash);

        if(!passwordMatches){
             return res.status(401).json({message: "Contraseña incorrecta"});
        }

        const token = jwt.sign({id: user._id?.toString()}, SECRET as string,{
            expiresIn: "1h"
        })
        return res.json({
            message: "Usuario Logeado",
            token: `Bearer ${token}`
        });
    } catch (err) {
        return res.status(500).json({error: "Error interno del servidor"});
    }
});

export default router;