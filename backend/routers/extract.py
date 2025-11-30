from fastapi import APIRouter
from services.github_scraper import GitHubScraper

router = APIRouter()
scraper = GitHubScraper()

@router.post("/extract")
async def extract_code(request: dict):
    """
    Extract code from Odoo GitHub repository
    
    Request body:
    - folderPath: Addon folder name (e.g., 'account')
    - filePaths: Optional list of specific file paths
    
    Returns:
    - success: Boolean indicating success
    - data: List of code entries
    - error: Error message if failed
    """
    try:
        folder_path = request.get('folderPath', '')
        file_paths = request.get('filePaths', [])
        
        # Extract code using GitHub scraper
        results = scraper.extract_code(
            folder_path=folder_path,
            file_paths=file_paths
        )
        
        return {
            'success': True,
            'data': results
        }
    except Exception as e:
        return {
            'success': False,
            'data': [],
            'error': str(e)
        }
