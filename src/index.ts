import { connectToMongoDB } from "./mongodb";
import express from "express";
import rutillas from "./routes";
import dotenv from "dotenv";

dotenv.config();

connectToMongoDB();
const app = express();
app.use(express.json());

app.use("/api/albums", rutillas);

app.listen(3000, ()=>console.log("El API Comenzó en el puerto 3000"));
