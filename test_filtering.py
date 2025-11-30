import requests
import sys

def test_filtering():
    url = "http://localhost:8000/api/extract"
    # Use full URL for 'account/controllers' to test parsing and filtering
    payload = {
        "folderPath": "https://github.com/odoo/odoo/tree/18.0/addons/account/controllers",
        "filePaths": [] # Request all files to test filtering
    }
    
    print(f"Sending request to {url}...")
    try:
        response = requests.post(url, json=payload, timeout=120)
        response.raise_for_status()
        
        data = response.json()
        if not data.get('success'):
            print(f"API Error: {data.get('error')}")
            return False
            
        files = data.get('data', [])
        print(f"Received {len(files)} files.")
        
        allowed_extensions = ('.py', '.csv', '.xml', '.js', '.scss')
        invalid_files = []
        
        for file in files:
            path = file['path']
            if not path.lower().endswith(allowed_extensions):
                invalid_files.append(path)
                
        if invalid_files:
            print("FAILED: Found files with invalid extensions:")
            for f in invalid_files[:10]:
                print(f"  - {f}")
            if len(invalid_files) > 10:
                print(f"  ... and {len(invalid_files) - 10} more.")
            return False
        else:
            print("SUCCESS: All files have valid extensions.")
            return True
            
    except Exception as e:
        print(f"Request failed: {e}")
        return False

if __name__ == "__main__":
    success = test_filtering()
    sys.exit(0 if success else 1)
