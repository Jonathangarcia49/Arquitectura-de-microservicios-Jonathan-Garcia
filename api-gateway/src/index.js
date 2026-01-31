const express = require("express");
const axios = require("axios");
const jwt = require("jsonwebtoken");
const morgan = require("morgan");

const app = express();
app.use(express.json());
app.use(morgan("dev"));

const PORT = 8080;
const JWT_SECRET = process.env.JWT_SECRET;

function auth(req, res, next) {
  if (req.path.startsWith("/auth")) return next();
  const h = req.headers.authorization || "";
  const t = h.replace("Bearer ", "");
  if (!t) return res.status(401).json({ msg: "No token" });
  try {
    req.user = jwt.verify(t, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ msg: "Invalid token" });
  }
}

app.use(auth);

app.post("/auth/register", (req, res) =>
  axios.post(process.env.AUTH_URL + "/register", req.body)
    .then(r => res.json(r.data))
    .catch(e => res.status(400).json(e.response.data))
);

app.post("/auth/login", (req, res) =>
  axios.post(process.env.AUTH_URL + "/login", req.body)
    .then(r => res.json(r.data))
    .catch(e => res.status(401).json(e.response.data))
);

app.get("/products", (req, res) =>
  axios.get(process.env.CATALOG_URL + "/products")
    .then(r => res.json(r.data))
);

app.post("/orders", (req, res) =>
  axios.post(process.env.ORDERS_URL + "/orders", {
    ...req.body,
    userId: req.user.sub
  }).then(r => res.json(r.data))
);

app.listen(PORT, () => console.log("Gateway running on 8080"));
