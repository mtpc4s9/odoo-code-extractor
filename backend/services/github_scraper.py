import requests
from typing import List, Dict

class GitHubScraper:
    API_BASE_URL = "https://api.github.com/repos/odoo/odoo"
    RAW_BASE_URL = "https://raw.githubusercontent.com/odoo/odoo/18.0/addons"
    BRANCH = "18.0"
    
    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'OdooCodeExtractor',
            'Accept': 'application/vnd.github.v3+json'
        })
    
    def parse_github_url(self, url_or_name: str) -> tuple[str, str]:
        """
        Parse input to get addon name and subdirectory path.
        
        Args:
            url_or_name: Full GitHub URL or simple addon name
            
        Returns:
            Tuple of (addon_name, subdirectory_path)
            subdirectory_path will be empty string if root of addon
        """
        if not url_or_name.startswith('http'):
            return url_or_name, ""
            
        try:
            # Example: https://github.com/odoo/odoo/tree/18.0/addons/account/controllers
            parts = url_or_name.split('/addons/')
            if len(parts) < 2:
                raise ValueError("URL must contain '/addons/'")
                
            path_after_addons = parts[1]
            path_parts = path_after_addons.split('/')
            
            addon_name = path_parts[0]
            subdir_path = '/'.join(path_parts[1:]) if len(path_parts) > 1 else ""
            
            return addon_name, subdir_path
        except Exception:
            # Fallback: try to guess if it's just a name
            return url_or_name.split('/')[-1], ""

    def get_folder_files(self, addon_name: str, subdir_filter: str = "") -> List[str]:
        """Get all file paths in a folder from GitHub recursively using Tree API"""
        try:
            # 1. Get SHA of the addon folder by listing 'addons' directory
            addons_url = f"{self.API_BASE_URL}/contents/addons?ref={self.BRANCH}"
            response = self.session.get(addons_url, timeout=10)
            response.raise_for_status()
            
            addons_list = response.json()
            folder_sha = None
            
            for item in addons_list:
                if item['name'] == addon_name and item['type'] == 'dir':
                    folder_sha = item['sha']
                    break
            
            if not folder_sha:
                raise Exception(f"Addon folder '{addon_name}' not found in Odoo {self.BRANCH} addons.")
            
            # 2. Get recursive tree of the addon folder
            tree_url = f"{self.API_BASE_URL}/git/trees/{folder_sha}?recursive=1"
            response = self.session.get(tree_url, timeout=10)
            response.raise_for_status()
            
            tree_data = response.json()
            
            # Filter for blobs (files)
            allowed_extensions = ('.py', '.csv', '.xml', '.js', '.scss')
            files = []
            for item in tree_data['tree']:
                if item['type'] == 'blob':
                    # item['path'] is relative to addon root (e.g. "controllers/main.py")
                    if not subdir_filter or item['path'].startswith(subdir_filter):
                        if item['path'].lower().endswith(allowed_extensions):
                            files.append(item['path'])
            
            return files
            
        except Exception as e:
            raise Exception(f"Failed to fetch folder contents: {str(e)}")
    
    def get_file_content(self, folder_name: str, file_path: str) -> str:
        """Get raw file content from GitHub"""
        # Remove leading slash if present
        file_path = file_path.lstrip('/')
        
        if folder_name:
            url = f"{self.RAW_BASE_URL}/{folder_name}/{file_path}"
        else:
            url = f"{self.RAW_BASE_URL}/{file_path}"
        
        try:
            response = self.session.get(url, timeout=10)
            response.raise_for_status()
            return response.text
        except Exception as e:
            raise Exception(f"Failed to fetch file {file_path}: {str(e)}")
    
    def extract_code(self, folder_path: str, file_paths: List[str] = None) -> List[Dict]:
        """
        Extract code from GitHub repository
        
        Args:
            folder_path: Addon folder name OR full GitHub URL
            file_paths: Optional list of specific file paths to extract
        
        Returns:
            List of dictionaries with folder name, path, file name, and code
        """
        results = []
        
        try:
            # Parse the input to get real addon name and optional subdirectory
            addon_name, subdir_path = self.parse_github_url(folder_path)
            
            # If no specific files provided, get all files in folder (filtered by subdir)
            if not file_paths or len(file_paths) == 0:
                if not addon_name:
                    raise ValueError("Folder path is required if no file paths are provided")
                file_paths = self.get_folder_files(addon_name, subdir_path)
            
            # Extract code for each file
            for file_path in file_paths:
                try:
                    code = self.get_file_content(addon_name, file_path)
                    
                    # Extract file name from path
                    file_name = file_path.split('/')[-1]
                    
                    # Infer folder name if not provided
                    current_folder = addon_name
                    if not current_folder:
                        current_folder = file_path.split('/')[0]
                        full_path = f'/addons/{file_path}'
                    else:
                        full_path = f'/addons/{addon_name}/{file_path}'
                    
                    results.append({
                        'folderName': current_folder,
                        'path': full_path,
                        'fileName': file_name,
                        'code': code
                    })
                except Exception as e:
                    # Log error but continue with other files
                    print(f"Error extracting {file_path}: {str(e)}")
                    continue
            
            return results
        except Exception as e:
            raise Exception(f"Failed to extract code: {str(e)}")
