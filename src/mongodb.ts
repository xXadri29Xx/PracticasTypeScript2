import {Db, MongoClient} from "mongodb";

let client: MongoClient;
let db: Db;

export const connectToMongoDB = async (): Promise<void> => {
    try{
        const urlMongo = `mongodb+srv://${process.env.MONGO_USER}:${process.env.MONGO_PASSWORD}@${process.env.MONGO_CLUSTER}.pcftgmf.mongodb.net/?appName=${process.env.MONGO_CLUSTER_NAME}`
        client = new MongoClient(urlMongo);
        await client.connect();
        db = client.db("BaseDeDatosBackend");
        console.log("Conectado a Mongo")

    }catch(err){
        console.error("Error al conectar a Mongo");
        process.exit(1);
    }
}

export const getDB = () :Db => db;