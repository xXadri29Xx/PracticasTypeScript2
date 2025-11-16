import { Router } from "express";
import dotenv from "dotenv";
import { ObjectId } from "mongodb";
import { getDB } from "../mongodb";
import { verifyToken, AuthRequest } from "../middlewares/verifyToken";

export type Product = {
    _id?: ObjectId;
    name: string;
    description?: string;
    price: number;
    stock: number;
    createdAt: Date;
};

dotenv.config();

const router = Router();
const coleccion = () => getDB().collection<Product>("Productos");

router.get("/", async (req, res) =>{
    try{
        const products = await coleccion().find().toArray();
        return res.status(200).json({
            message: "Listado de productos",
            products
        });

    }catch(err){
        return res.status(500).json({ error: "Error al obtener los productos" });
    }
});

router.post("/", verifyToken, async (req: AuthRequest, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: "Token inválido" });
        }

        const { name, description, price, stock } = req.body;

        if (!name || typeof(price) !== "number" || price <= 0 || typeof(stock) !== "number" || stock < 0) {
            return res.status(400).json({ error: "Invalid JSON body" });
        }

        const newProduct: Product = {
            name,
            description: description || "",
            price,
            stock,
            createdAt: new Date()
        };

        const products = coleccion();
        const result = await products.insertOne(newProduct);

        return res.status(201).json({ 
            message: "Producto creado",
            id: result.insertedId
        });
    } catch (err) {
        return res.status(500).json({ error: "Error interno del servidor" });
    }
});

export default router;