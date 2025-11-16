import { Router } from "express";
import dotenv from "dotenv";
import { ObjectId } from "mongodb";
import { getDB } from "../mongodb";
import { verifyToken, AuthRequest } from "../middlewares/verifyToken";
import { Product } from "./products";

type CartItem = {
    productId: ObjectId;
    quantity: number;
};

type Cart = {
    _id?: ObjectId;
    userId: ObjectId;
    items: CartItem[];
};

dotenv.config();

const router = Router();

router.put("/add", verifyToken, async (req: AuthRequest, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: "Token inválido" });
        }

        const { productId, quantity } = req.body as CartItem;

        if (!productId || quantity <= 0) {
            return res.status(400).json({ error: "Invalid JSON body" });
        }

        const cartsCollection = getDB().collection<Cart>("Carts");
        const productsCollection = getDB().collection<Product>("Productos");

        const productObjectId = new ObjectId(productId);

        const product = await productsCollection.findOne({ _id: productObjectId  });
        if (!product) {
            return res.status(404).json({ error: "Product not found", productObjectId});
        }

        if (quantity > product.stock) {
            return res.status(400).json({ message: "Insufficient stock" });
        }

        const userId = new ObjectId(req.user.id);

        let cart = await cartsCollection.findOne({ userId });

        if (!cart) {
            const newCart: Cart = {
                userId,
                items: [{ productId, quantity }]
            };
            const result = await cartsCollection.insertOne(newCart);
            cart = { ...newCart, _id: result.insertedId };
        } else {
            const existingItemIndex = cart.items.findIndex(item => item.productId === productId);
            if (existingItemIndex >= 0) {
                cart.items[existingItemIndex].quantity += Number(quantity);
            } else {
                cart.items.push({ productId, quantity });
            }

            await cartsCollection.updateOne(
                { _id: cart._id },
                { $set: { items: cart.items } }
            );
        }

        return res.status(200).json({ 
            message: "Carrito actualizado", 
            cart 
        });
    } catch (err) {
        return res.status(500).json({ error: "Error interno del servidor"});
    }
});

router.get("/", verifyToken, async (req: AuthRequest, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: "Token inválido" });
        }

        const userId = new ObjectId(req.user.id);
        const cartsCollection = getDB().collection<Cart>("Carts");

        const cart = await cartsCollection.findOne({ userId });

        if (!cart) {
            return res.status(200).json({ message: "Carrito vacío"});
        }

        return res.status(200).json({ 
            message: "Carrito obtenido",
            cart 
        });
    } catch (err) {
        return res.status(500).json({ error: "Error interno del servidor" });
    }
});

export default router;