import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import router from "./routes/meja.routes.js";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send('Hello World!');
});

app.use(router)


const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running in port  ${PORT}`)
})