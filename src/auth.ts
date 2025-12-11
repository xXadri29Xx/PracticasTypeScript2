import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { getDB } from "./db/mongo";
import { ObjectId } from "mongodb";

dotenv.config();

export type TokenPayload = {
    userID: string;
}

const SUPER_SECRET = process.env.SUPER_SECRET;

export const signToken = (userID: string) => {
    return jwt.sign({userID}, SUPER_SECRET!, { expiresIn: "7d"});
}

export const verifyToken = (token: string): TokenPayload | null => {
    try {
        return jwt.verify(token, SUPER_SECRET!) as TokenPayload
    } catch{
        return null;
    }
}

export const getUserFromToken = async (token: string) => {
    const payload = verifyToken(token);
    if(!payload){return null};

    const db = getDB();
    return await db.collection("Users").findOne({_id: new ObjectId(payload.userID)})
}