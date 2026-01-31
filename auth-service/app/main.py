from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from .db import users
from .security import hash, verify, token

app = FastAPI()

class User(BaseModel):
    email: str
    password: str

@app.post("/register")
def register(u: User):
    if users.find_one({"email": u.email}):
        raise HTTPException(409, "Exists")
    users.insert_one({"email": u.email, "password": hash(u.password)})
    return {"msg": "registered"}

@app.post("/login")
def login(u: User):
    user = users.find_one({"email": u.email})
    if not user or not verify(u.password, user["password"]):
        raise HTTPException(401, "Invalid")
    return {"token": token(str(user["_id"]))}
