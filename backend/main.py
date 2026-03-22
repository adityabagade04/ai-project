import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
from database.mongodb import connect_db, close_db
from routes.chat import router as chat_router
from routes.auth import router as auth_router
from routes.routine import router as routine_router

REPORTS_DIR = os.path.join(os.path.dirname(__file__), "reports")
os.makedirs(REPORTS_DIR, exist_ok=True)


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    yield
    await close_db()


app = FastAPI(
    title="MediAssist AI",
    description="AI Medical Triage Agent API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve PDF reports as static files (also accessible via /api/chat/report/:id)
app.mount("/reports", StaticFiles(directory=REPORTS_DIR), name="reports")

app.include_router(chat_router)
app.include_router(auth_router)
app.include_router(routine_router)


@app.get("/")
async def root():
    return {"message": "MediAssist AI is running", "docs": "/docs"}
