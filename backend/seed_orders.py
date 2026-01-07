from pymongo import MongoClient
from datetime import datetime, timedelta
import random

# 🔗 MongoDB connection
client = MongoClient("mongodb://127.0.0.1:27017")
db = client["shopsphere"]
orders = db["orders"]

# 🛒 Sample products
products = [
    {"name": "Laptop", "price": 50000},
    {"name": "Phone", "price": 20000},
    {"name": "Headphones", "price": 3000},
    {"name": "Keyboard", "price": 2500},
]

# 👤 Dummy user id (ANY valid ObjectId string)
USER_ID = "695dec2206eb9e79ab7565bf"  # admin or user id is fine

# 🧹 Optional: clear old orders
orders.delete_many({})
print("🧹 Old orders cleared")

# 📈 Insert fake orders
fake_orders = []

for i in range(120):  # 👈 change number if you want more/less
    product = random.choice(products)
    days_ago = random.randint(0, 14)

    created_at = datetime.now() - timedelta(days=days_ago)

    fake_orders.append({
        "userId": USER_ID,
        "product": product["name"],
        "amount": product["price"],
        "status": "completed",
        "createdAt": created_at,
        "updatedAt": created_at
    })

orders.insert_many(fake_orders)

print(f"✅ Inserted {len(fake_orders)} fake orders")
