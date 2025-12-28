import os
import random
import subprocess
import signal
import sys
from datetime import datetime
from typing import List
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, HTMLResponse
from pydantic import BaseModel
from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, ARRAY
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv
import httpx

load_dotenv()

DATABASE_URL = os.environ.get("DATABASE_URL")
if not DATABASE_URL:
    raise Exception("DATABASE_URL must be set")

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, nullable=False)
    balance = Column(Float, default=1000.0)

class Spin(Base):
    __tablename__ = "spins"
    id = Column(Integer, primary_key=True, index=True)
    userId = Column("userId", Integer, nullable=False)
    bet = Column(Float, nullable=False)
    win = Column(Float, nullable=False)
    result = Column(ARRAY(String), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)

Base.metadata.create_all(bind=engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SYMBOLS = ["cherry", "bell", "bar", "seven", "diamond", "wild", "bonus"]
WEIGHTS = [30, 25, 20, 10, 8, 5, 2]

def get_random_symbol() -> str:
    return random.choices(SYMBOLS, weights=WEIGHTS, k=1)[0]

def calculate_win(result: List[str], bet: float) -> tuple:
    symbol1, symbol2, symbol3 = result
    
    if symbol1 == "bonus" and symbol2 == "bonus" and symbol3 == "bonus":
        return (bet * 100, True)
    if symbol1 == "bonus" or symbol2 == "bonus" or symbol3 == "bonus":
        bonus_count = result.count("bonus")
        if bonus_count >= 2:
            return (0, True)
    
    def matches(s1, s2):
        return s1 == s2 or s1 == "wild" or s2 == "wild"
    
    if matches(symbol1, symbol2) and matches(symbol2, symbol3) and matches(symbol1, symbol3):
        if "seven" in result or (symbol1 == "wild" and symbol2 == "wild" and symbol3 == "wild"):
            return (bet * 50, False)
        elif "diamond" in result:
            return (bet * 30, False)
        elif "bar" in result:
            return (bet * 15, False)
        elif "bell" in result:
            return (bet * 10, False)
        elif "cherry" in result:
            return (bet * 5, False)
        else:
            return (bet * 3, False)
    
    if matches(symbol1, symbol2) or matches(symbol2, symbol3):
        if "seven" in [symbol1, symbol2] or "seven" in [symbol2, symbol3]:
            return (bet * 2, False)
        else:
            return (bet * 1, False)
    
    return (0, False)

class SpinRequest(BaseModel):
    userId: int
    bet: float

@app.get("/api/user")
def get_user():
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.username == "player1").first()
        if not user:
            user = User(username="player1", balance=1000.0)
            db.add(user)
            db.commit()
            db.refresh(user)
        return {"id": user.id, "username": user.username, "balance": user.balance}
    finally:
        db.close()

@app.post("/api/spin")
def spin(request: SpinRequest):
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.id == request.userId).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        if request.bet <= 0:
            raise HTTPException(status_code=400, detail="Bet must be greater than zero")
        
        current_balance = float(user.balance) if user.balance else 0.0
        if current_balance < request.bet:
            raise HTTPException(status_code=400, detail="Insufficient balance")
        
        result = [get_random_symbol(), get_random_symbol(), get_random_symbol()]
        win_amount, is_bonus = calculate_win(result, request.bet)
        
        user.balance = user.balance - request.bet + win_amount
        
        new_spin = Spin(
            userId=user.id,
            bet=request.bet,
            win=win_amount,
            result=result,
            timestamp=datetime.utcnow()
        )
        db.add(new_spin)
        db.commit()
        db.refresh(new_spin)
        db.refresh(user)
        
        return {
            "spin": {
                "id": new_spin.id,
                "userId": new_spin.userId,
                "bet": new_spin.bet,
                "win": new_spin.win,
                "result": new_spin.result,
                "timestamp": new_spin.timestamp.isoformat()
            },
            "newBalance": user.balance
        }
    finally:
        db.close()

try:
    app.mount("/assets", StaticFiles(directory="dist/public/assets"), name="assets")
except:
    pass

@app.get("/{full_path:path}")
async def serve_spa(full_path: str):
    index_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "dist/public/index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    return HTMLResponse(content="<h1>Build the frontend first: npm run build</h1>", status_code=404)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000)
