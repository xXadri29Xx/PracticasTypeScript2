import {Db, MongoClient} from "mongodb";


let client: MongoClient;
let db: Db;

export const connectToMongoDB = async (): Promise<void> => {
    try{
        const urlMongo = `mongodb+srv://${process.env.MONGO_USER}:${process.env.MONGO_PASSWORD}@${process.env.MONGO_CLUSTER}.zk0dgfw.mongodb.net/?appName=${process.env.MONGO_CLUSTER_NAME}`
        client = new MongoClient(urlMongo);
        await client.connect();
        db = client.db("DatabaseBackend");
        console.log("Conectado a mongo Mamí")

    }catch(err){
        console.error("Error al conectar a mongo");
        process.exit(1);
    }
}

export const getDB = () :Db => db;
