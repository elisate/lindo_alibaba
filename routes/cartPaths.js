import { addToCart,getCart,removeFromCart,reduceFromCart,IncreaseToCart } from "../controllers/cartController.js";
import express from "express"
import { Auth } from "../utils/jwtFunction.js";
const cartRouter=express();
//cart Route
cartRouter.post("/addToCart",Auth,addToCart);
cartRouter.get("/getCartByUserId",Auth,getCart);
cartRouter.delete("/removeFromCart/:productId",Auth,removeFromCart);
cartRouter.delete("/reduceFromCart/:productId",Auth,reduceFromCart);
cartRouter.post("/IncreaseToCart",Auth,IncreaseToCart);

export default cartRouter;