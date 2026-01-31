from pymongo import MongoClient
import os
client = MongoClient(os.getenv("MONGO_AUTH_URI"))
db = client.get_database()
users = db["users"]
