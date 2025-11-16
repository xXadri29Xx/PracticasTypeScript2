import express from "express";
import dotenv from "dotenv";
import authRoutes from "./routes/auth";
import productRoutes from "./routes/products"
import cartRoutes from "./routes/cart"
import { connectToMongoDB } from "./mongodb";

dotenv.config();
connectToMongoDB();

const app = express();
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);

app.use((req, res) => {
    res.status(404).json({ message: "Not found" });
});

const port = 3000;
app.listen(port, ()=>console.log(`El API comenzó en el puerto ${port}`));