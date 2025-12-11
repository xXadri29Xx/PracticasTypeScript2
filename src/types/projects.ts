import { Task } from "./tasks"
import { User } from "./users"

export type Project = {
        _id?: string
        name: string
        description: string
        startDate: string
        endDate: string
        owner: User
        menbers: User[]
        tasks: Task[]
    }
