export interface ExtractionRequest {
    folderPath: string;
    filePaths: string[];
}

export interface CodeEntry {
    folderName: string;
    path: string;
    fileName: string;
    code: string;
}

export interface ExtractionResponse {
    success: boolean;
    data: CodeEntry[];
    error?: string;
}
