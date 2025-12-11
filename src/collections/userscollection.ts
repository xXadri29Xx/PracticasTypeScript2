import { resolveObjectURL } from "buffer";
import { getDB } from "../db/mongo";
import bcrypt from "bcryptjs";
import { Collection, ObjectId } from "mongodb";

const COLLECTION = "Users";
const COLLECTION_PROJECTS = "Projects";


export const createUser = async (username: string, email: string, password: string) => {
    const db = getDB();
    const passwordEncriptada = await bcrypt.hash(password, 10);

    const result = await db.collection(COLLECTION).insertOne({
        username,
        email,
        password: passwordEncriptada,
        createdAt: new Date().toString()
    });
    
    return result.insertedId.toString();
}

export const validateUser = async (email: string, password: string) => {
    const db = getDB();
    const user = await db.collection(COLLECTION).findOne({email});
    if(!user) return null;
    
    const comparacion = await bcrypt.compare(password, user.password);
    if(!comparacion) return null; 

    return user;
}

export const findUserById = async (id: string) => {
    const db = getDB();
    return await db.collection(COLLECTION).findOne({_id: new ObjectId(id)});
}

export const userAdded = async(projectId: string, userId: string) =>{
    const db = getDB();
    const user = await db.collection(COLLECTION).findOne({_id: new ObjectId(userId)});
    await db.collection(COLLECTION_PROJECTS).updateOne({_id: new ObjectId(projectId)}, {$addToSet: {members: user}});
    const project = await db.collection(COLLECTION_PROJECTS).findOne({_id: new ObjectId(projectId)});
    return project;
}