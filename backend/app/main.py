from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .routers import auth_router, bookings_router, hotels_router, rooms_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: tables are created via Alembic migrations
    yield
    # Shutdown
    from .database import engine
    await engine.dispose()


app = FastAPI(
    title=settings.APP_NAME,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth_router)
app.include_router(hotels_router)
app.include_router(rooms_router)
app.include_router(bookings_router)


@app.get("/api/health")
async def health_check():
    return {"status": "ok"}
