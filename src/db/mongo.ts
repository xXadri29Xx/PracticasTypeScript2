import {Db, MongoClient} from "mongodb";
import dotenv from "dotenv";

dotenv.config();
let client: MongoClient;
let baseDeDatos: Db;
const dBName = "GestiondeProyectos";


export const connectToMongoDB = async (): Promise<void> => {
    try{
        const mongoUrl = process.env.MONGO_URL;

        client = new MongoClient(mongoUrl!);
        await client.connect();
        baseDeDatos = client.db(dBName);
        console.log("Conectado al mongo")
    }catch(err){
        console.log("Error al conectar a Mongo", err);
    }
}

export const getDB = () :Db => baseDeDatos;