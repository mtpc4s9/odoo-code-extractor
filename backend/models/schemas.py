from pydantic import BaseModel
from typing import List

class ExtractionRequest(BaseModel):
    folderPath: str
    filePaths: List[str] = []

class CodeEntry(BaseModel):
    folderName: str
    path: str
    fileName: str
    code: str

class ExtractionResponse(BaseModel):
    success: bool
    data: List[CodeEntry]
    error: str = None
