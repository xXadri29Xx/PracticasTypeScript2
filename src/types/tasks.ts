import { User } from "./users"


export type Task = {
        _id?: string
        title:  string
        projectId: string
        assignedTo: User
        status: string
        priority: string
        dueDate: string
    }