from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import extract, markdown

app = FastAPI(
    title="Odoo Code Extractor API",
    description="Extract source code from Odoo 18 addons on GitHub",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(extract.router, prefix="/api", tags=["extract"])
app.include_router(markdown.router, prefix="/api", tags=["markdown"])

@app.get("/")
async def root():
    return {
        "message": "Odoo Code Extractor API",
        "version": "1.0.0",
        "docs": "/docs"
    }

@app.get("/health")
async def health():
    return {"status": "healthy"}
