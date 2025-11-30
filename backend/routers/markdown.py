from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from services.markdown_service import MarkdownService

router = APIRouter()
markdown_service = MarkdownService()

class CodeEntry(BaseModel):
    folderName: str
    path: str
    fileName: str
    code: str

class MarkdownRequest(BaseModel):
    files: List[CodeEntry]

@router.post("/generate-markdown")
async def generate_markdown(request: MarkdownRequest):
    """
    Generate Markdown content from a list of code entries.
    """
    try:
        # Convert Pydantic models to dicts for the service
        files_data = [entry.dict() for entry in request.files]
        
        markdown_content = markdown_service.generate_markdown(files_data)
        
        return {
            "success": True,
            "markdown": markdown_content
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
