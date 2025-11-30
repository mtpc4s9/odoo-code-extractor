import ast
import re
from typing import List, Dict, Set

class MarkdownService:
    def __init__(self):
        pass

    def _extract_keywords_from_path(self, file_path: str) -> Set[str]:
        """Extract keywords from file path and name."""
        keywords = set()
        
        # Split path into parts
        parts = file_path.split('/')
        
        # Add parts as keywords (excluding common generic terms if desired, but keeping simple for now)
        for part in parts:
            # Remove extension
            clean_part = part.replace('.py', '').replace('.xml', '').replace('.csv', '')
            if clean_part not in ['addons', 'models', 'controllers', 'views', 'wizard', 'report', 'data', 'security']:
                keywords.add(clean_part)
                
        return keywords

    def _extract_odoo_keywords(self, code_content: str) -> Set[str]:
        """Extract Odoo specific keywords using AST and Regex."""
        keywords = set()
        
        try:
            tree = ast.parse(code_content)
            
            for node in ast.walk(tree):
                # Extract Class Names
                if isinstance(node, ast.ClassDef):
                    keywords.add(node.name)
                    
                    # Extract Inheritance
                    for base in node.bases:
                        if isinstance(base, ast.Attribute):
                            # e.g. models.Model
                            pass 
                        elif isinstance(base, ast.Name):
                            keywords.add(base.id)
                            
                # Extract _name, _description, _inherit assignments
                if isinstance(node, ast.Assign):
                    for target in node.targets:
                        if isinstance(target, ast.Name) and isinstance(node.value, ast.Constant):
                            if target.id == '_name':
                                keywords.add(node.value.value)
                            elif target.id == '_description':
                                # Add words from description? Maybe just the whole phrase is too long.
                                # Let's add key terms from description
                                desc_words = re.findall(r'\w+', node.value.value)
                                for word in desc_words:
                                    if len(word) > 3:
                                        keywords.add(word.lower())
                            elif target.id == '_inherit':
                                keywords.add(node.value.value)
                                
        except SyntaxError:
            # If code is not valid Python (e.g. XML or incomplete), fallback to regex
            pass
        except Exception:
            pass

        # Regex fallback for XML or if AST fails
        # Extract model names in XML
        xml_models = re.findall(r'model="([^"]+)"', code_content)
        keywords.update(xml_models)
        
        return keywords

    def generate_keywords(self, file_path: str, code_content: str) -> List[str]:
        """Generate a list of keywords for a file."""
        keywords = set()
        
        # 1. Path & Naming
        keywords.update(self._extract_keywords_from_path(file_path))
        
        # 2. Code Analysis & Odoo Patterns
        if file_path.endswith('.py'):
            keywords.update(self._extract_odoo_keywords(code_content))
        elif file_path.endswith('.xml'):
            keywords.update(self._extract_odoo_keywords(code_content))
            
        # 3. Add generic Odoo tag
        keywords.add('odoo18')
        
        return sorted(list(keywords))

    def generate_markdown(self, files_data: List[Dict]) -> str:
        """
        Generate a single Markdown string from a list of file data.
        
        files_data structure:
        [
            {
                'folderName': 'account',
                'path': '/addons/account/models/account_move.py',
                'fileName': 'account_move.py',
                'code': '...'
            },
            ...
        ]
        """
        md_lines = []
        
        # Document Header
        md_lines.append("---")
        md_lines.append(f"Document: Odoo 18 Code Documentation")
        md_lines.append(f"Total Files: {len(files_data)}")
        md_lines.append("---")
        md_lines.append("")
        md_lines.append("# Odoo 18 Code Export")
        md_lines.append("")
        
        for file in files_data:
            folder_name = file.get('folderName', 'Unknown')
            file_path = file.get('path', '')
            file_name = file.get('fileName', '')
            code = file.get('code', '')
            
            # Generate Keywords
            keywords = self.generate_keywords(file_path, code)
            
            # Section Header
            md_lines.append("---")
            md_lines.append("")
            md_lines.append(f"## File: {file_path}")
            md_lines.append("")
            
            # Metadata Block
            md_lines.append(f"**Module**: `{folder_name}`")
            md_lines.append("")
            md_lines.append(f"**Keywords**: {', '.join([f'`{k}`' for k in keywords])}")
            md_lines.append("")
            
            # Determine Language for Code Block
            lang = 'python'
            if file_name.endswith('.xml'):
                lang = 'xml'
            elif file_name.endswith('.js'):
                lang = 'javascript'
            elif file_name.endswith('.css') or file_name.endswith('.scss'):
                lang = 'css'
            elif file_name.endswith('.csv'):
                lang = 'csv'
            
            # Code Block
            md_lines.append(f"```{lang}")
            md_lines.append(code)
            md_lines.append("```")
            md_lines.append("")
            
        return "\n".join(md_lines)
