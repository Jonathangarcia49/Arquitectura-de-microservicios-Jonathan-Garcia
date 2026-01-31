from pymongo import MongoClient
import os
client = MongoClient(os.getenv("MONGO_ORDERS_URI"))
db = client.get_database()
orders = db["orders"]
