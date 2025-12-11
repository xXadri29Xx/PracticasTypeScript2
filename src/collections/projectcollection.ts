import { ObjectId } from "mongodb";
import { getDB } from "../db/mongo";
import { User } from "../types/users";

const COLLECTION_PROJECTS = "Projects";

export const startProject = async(name: string, description: string, startDate: string, endDate: string, user: User, members: User) =>{
    const db = getDB();
    const result = await db.collection(COLLECTION_PROJECTS).insertOne({
        name,
        description,
        startDate: new Date().toString(),
        endDate: new Date().toString(),
        owner: user,
        members
    });
    const newProject = await db.collection(COLLECTION_PROJECTS).findOne({_id: result.insertedId});
    return newProject;
}

export const modifyProject = async(id:string, name:string, description:string, startDate:string, endDate:string, members:string[]) =>{
    const db = getDB();
    await db.collection(COLLECTION_PROJECTS).updateOne({_id: new ObjectId(id)}, {$set:{name,description,startDate,endDate,members}});
    const updatedProject = await db.collection(COLLECTION_PROJECTS).findOne({_id: new ObjectId(id)});
    return updatedProject;
}

export const removeProject = async(id:string)=>{
    const db = getDB();
    const deleteProject = await db.collection(COLLECTION_PROJECTS).deleteOne({_id: new ObjectId(id)});
    if(deleteProject.deletedCount){
        return true;
    }
    return false;
}
