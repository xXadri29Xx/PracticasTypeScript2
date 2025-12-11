import { ObjectId } from "mongodb";
import { getDB } from "../db/mongo";
import { User } from "../types/users";


const COLLECTION_TASKS = "Tasks";

export const newTask = async(projectId:string, title:string, assignedTo:User, priority:string, dueDate:string) =>{
    const db = getDB();
    await db.collection(COLLECTION_TASKS).insertOne({
        title,
        projectId,
        assignedTo,
        status: "Pending",
        priority,
        dueDate: new Date().toString()
    })
    const addTask = await db.collection(COLLECTION_TASKS).findOne({projectId});
    return addTask;
}

export const updateTask = async(taskId:string, status:string) =>{
    const db = getDB();
    await db.collection(COLLECTION_TASKS).updateOne({_id: new ObjectId(taskId)}, {$set: {status: status}});
    const modifyTask = await db.collection(COLLECTION_TASKS).findOne({_id: new ObjectId(taskId)});
    return modifyTask;
}