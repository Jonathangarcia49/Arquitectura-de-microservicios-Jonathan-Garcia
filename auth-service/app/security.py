import hashlib
import os
from jose import jwt
from datetime import datetime, timedelta

SECRET = os.getenv("JWT_SECRET", "super_secret_123")

def hash(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()

def verify(password: str, hashed: str) -> bool:
    return hash(password) == hashed

def token(sub: str) -> str:
    payload = {
        "sub": sub,
        "exp": datetime.utcnow() + timedelta(hours=1)
    }
    return jwt.encode(payload, SECRET, algorithm="HS256")
