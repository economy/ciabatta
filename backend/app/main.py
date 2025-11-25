from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import game
from app.core.config import settings


app = FastAPI(title="Chess Opening Practice API")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],  # Vite default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(game.router)


@app.get("/")
async def root():
    return {"message": "Chess Opening Practice API"}


@app.get("/health")
async def health():
    return {"status": "healthy"}

