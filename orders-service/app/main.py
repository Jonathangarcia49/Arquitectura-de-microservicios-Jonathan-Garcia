from fastapi import FastAPI
from pydantic import BaseModel
from datetime import datetime
from .db import orders

app = FastAPI()

class Order(BaseModel):
    userId: str
    items: list
    total: float

@app.post("/orders")
def create(o: Order):
    doc = o.dict()
    doc["createdAt"] = datetime.utcnow().isoformat()
    orders.insert_one(doc)
    return doc
