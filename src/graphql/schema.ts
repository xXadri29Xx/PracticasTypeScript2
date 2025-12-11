import { gql } from "apollo-server";

export const typeDefs = gql`
    enum TaskStatus { Pending IN_PROGRESS COMPLETED }
    enum Priority { LOW MEDIUM HIGH }

    type User {
        _id: ID!
        username: String!
        email: String!
        password: String
        createdAt: String
    }

    type Task {
        _id: ID!
        title:  String!
        projectId: ID!
        assignedTo: User
        status: TaskStatus!
        priority: Priority
        dueDate: String
    }

    type Project {
        _id: ID!
        name: String!
        description: String
        startDate: String!
        endDate: String!
        owner: User!
        members: [User!]!
        tasks: [Task!]!
    }

    input RegisterInput {
        username: String!
        email: String! 
        password: String!
    }

    input LoginInput {
        email: String!
        password: String!
    }

    type AuthToken {
        token: String!
        user: User!
    }

    input CreateProjectInput {
        name: String!
        description: String
        startDate: String!
        endDate: String!
        members: [ID!]
    }

    input UpdateProjectInput {
        name: String
        description: String
        startDate: String
        endDate: String
        members: [ID!]
    }

    input TaskInput {
        title: String!
        assignedTo: ID
        priority: Priority
        dueDate: String
    }

    input UpdateTaskInput {
        title: String
        assignedTo: ID
        status: TaskStatus
        priority: Priority
        dueDate: String
    }

    type Query {
        myProjects: [Project!]!
        projectDetails(projectId: ID!): Project
        users: [User!]!
    }

    type Mutation {
        register(input: RegisterInput!): AuthToken!
        login(input: LoginInput!): AuthToken!
        createProject(input: CreateProjectInput!): Project!
        updateProject(id: ID!, input: UpdateProjectInput!): Project!
        addMember(projectId: ID!, userId: ID!): Project!
        createTask(projectId: ID!, input: TaskInput!): Task!
        updateTaskStatus(taskId: ID!, status: TaskStatus!): Task!
        deleteProject(id: ID!): Boolean!
    }
`;