import type { IResolvers } from "@graphql-tools/utils";
import { getDB } from "../db/mongo";
import { ObjectId } from "mongodb";
import { createUser, userAdded, validateUser } from "../collections/userscollection";
import { signToken } from "../auth";
import { modifyProject, removeProject, startProject } from "../collections/projectcollection";
import { newTask, updateTask } from "../collections/taskscollection";

const COLLECTION = "GestiondeProyectos";

const COLLECTION_USERS = "Users";
const COLLECTION_TASKS = "Tasks";
const COLLECTION_PROJECTS = "Projects";

export const resolvers: IResolvers = {
    Query:{
        myProjects: async (_, __, {user})=>{
            if(!user) throw new Error("Autenticación Requerida");
            const db = getDB();
            return db.collection(COLLECTION_PROJECTS).find({ $or: [{owner: user._id}, {members: user._id}]}).toArray();
        },

        projectDetails: async (_, { projectId }, {user})=>{
            if(!user) throw new Error("Autenticación Requerida");
            const db = getDB();
            return db.collection(COLLECTION_PROJECTS).findOne({_id: new ObjectId(projectId)});
        },

        users: async (_, __, {user})=>{
            if(!user) throw new Error("Autenticación Requerida");
            const db = getDB();
            const users = await db.collection(COLLECTION_USERS).find().toArray();
            return users.map(u => ({
                _id: u._id,
                username: u.username,
                email: u.email,
                createdAt: u.createdAt
            }));
        }
    },
    Mutation: {
        register: async(_, {input}) =>{
            const { username, email, password } = input;
            const userId = await createUser(username, email, password);
            const token = signToken(userId);
            const db = getDB();
            const user = await db.collection(COLLECTION_USERS).findOne({ _id: new ObjectId(userId)});
            return {
                token,
                user
            };
        },

        login: async(_, {input}) =>{
            const { email, password } = input;
            const user = await validateUser(email,password);
            if(!user) throw new Error("Esos credenciales no son validos");
            const token = signToken(user._id.toString());
            return {
                token,
                user
            };
        },

        createProject: async(_, {input}, {user})=>{
            if(!user) throw new Error("Autenticación Requerida");
            const { name, description, startDate, endDate, members } = input;
            return await startProject(name, description, startDate, endDate, user, members);
        },

        updateProject: async(_, {id, input}, {user}) => {
            if(!user) throw new Error("Autenticación Requerida");
            const { name, description, startDate, endDate, members } = input;
            return await modifyProject(id, name, description, startDate, endDate, members);
        },

        addMember: async(_, {projectId, userId}, {user}) =>{
            if(!user) throw new Error("Autenticación Requerida");
            return await userAdded(projectId, userId);
        },

        createTask: async(_, {projectId, input}, {user}) =>{
            if(!user) throw new Error("Autenticación Requerida");
            const {title, assignedTo, priority, dueDate} = input
            return await newTask(projectId, title, assignedTo, priority, dueDate);
        },

        updateTaskStatus: async(_, {taskId, status}, {user}) =>{
            if(!user) throw new Error("Autenticación Requerida");
            return await updateTask(taskId, status);
        },

        deleteProject: async(_, {id}, {user}) =>{
            if(!user) throw new Error("Autenticación Requerida");
            return  await removeProject(id);
        }
    },
    Project: {
        members: async (project, _, { db }) => {
            return db
                .collection(COLLECTION_USERS)
                .find({ _id: { $in: project.members.map((id:string|ObjectId) => new ObjectId(id)) } })
                .toArray();
        },

        tasks: async (project, _, { db }) => {
            return db
                .collection(COLLECTION_TASKS)
                .find({ projectId: project._id.toString() })
                .toArray();
        },

        owner: async (project, _, { db }) => {
            return db.collection(COLLECTION_USERS)
                .findOne({ _id: new ObjectId(project.owner) });
        }
    },

    Task: {
        assignedTo: async (task, _, { db }) => {
            if (!task.assignedTo) return null;

            return db.collection(COLLECTION_USERS)
                .findOne({ _id: new ObjectId(task.assignedTo) });
        }
    }
}
