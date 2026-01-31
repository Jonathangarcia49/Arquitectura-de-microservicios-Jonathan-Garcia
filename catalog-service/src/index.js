const express = require("express");
const { MongoClient } = require("mongodb");

const app = express();
app.use(express.json());

const client = new MongoClient(process.env.MONGO_CATALOG_URI);
let db;

client.connect().then(() => {
  db = client.db();
  app.listen(3001, () => console.log("Catalog on 3001"));
});

app.get("/products", async (_, res) => {
  const products = await db.collection("products").find().toArray();
  res.json(products);
});
