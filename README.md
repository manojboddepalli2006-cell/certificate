# Certificate Authenticity Detection System

A full-stack application for detecting and verifying certificate authenticity using OCR, metadata analysis, QR code verification, and tamper detection.

## Tech Stack

### Backend
- **Python 3.9+**
- **FastAPI** - Modern, fast web framework
- **MongoDB Atlas** - Document-based database
- **Motor** - Async MongoDB driver
- **Pydantic** - Data validation

### Frontend
- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client

## Project Structure

```
.
├── backend/
│   ├── app/
│   │   ├── models/          # Pydantic models for MongoDB collections
│   │   ├── routers/         # API route handlers
│   │   ├── services/        # Core business logic modules
│   │   └── database.py      # MongoDB connection
│   ├── main.py              # FastAPI application entry point
│   ├── requirements.txt     # Python dependencies
│   └── .env.example         # Environment variables template
│
└── frontend/
    ├── app/                 # Next.js app directory
    │   ├── page.tsx         # Home page
    │   ├── upload/          # Certificate upload page
    │   ├── certificates/    # Certificate listing and detail pages
    │   ├── trust-scores/    # Trust score dashboard
    │   └── analytics/       # Analytics page
    ├── lib/                 # Utility functions
    ├── package.json         # Node dependencies
    └── .env.example         # Environment variables template
```

## Core Modules

1. **PDF → PNG Conversion** - Convert PDF pages to images for analysis
2. **OCR Extraction** - Extract text using Tesseract OCR
3. **Metadata Parsing** - Extract PDF metadata and XMP data
4. **QR Code Detection** - Detect and verify QR codes
5. **PDF Authenticity Check** - Verify digital signatures and modifications
6. **Tamper Detection** - Detect tampering with heatmap visualization
7. **Trust Score** - Calculate comprehensive trust score with explanations

## MongoDB Collections

- `certificates` - Certificate metadata
- `ocr_results` - OCR extraction results
- `metadata_results` - PDF metadata analysis
- `qr_results` - QR code detection results
- `tamper_analysis` - Tamper detection results
- `trust_scores` - Calculated trust scores
- `users` - User accounts
- `audit_logs` - System audit logs

## Setup Instructions

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Copy environment file and configure:
```bash
cp .env.example .env
# Edit .env with your MongoDB Atlas connection string, S3 credentials, etc.
```

5. Run the server:
```bash
python main.py
# Or: uvicorn main:app --reload
```

The API will be available at `http://localhost:8000`
API documentation at `http://localhost:8000/docs`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Copy environment file:
```bash
cp .env.example .env.local
# Edit .env.local with your API URL
```

4. Run development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

## Environment Variables

### Backend (.env)
- `MONGODB_URL` - MongoDB Atlas connection string
- `MONGODB_DATABASE` - Database name
- `AWS_ACCESS_KEY_ID` - AWS S3 access key
- `AWS_SECRET_ACCESS_KEY` - AWS S3 secret key
- `AWS_REGION` - AWS region
- `S3_BUCKET_NAME` - S3 bucket name
- `SECRET_KEY` - Secret key for JWT tokens
- `TESSERACT_CMD` - Path to Tesseract executable

### Frontend (.env.local)
- `NEXT_PUBLIC_API_URL` - Backend API URL (default: http://localhost:8000)

## API Endpoints

| Method | Path | Description |
| ------ | ---- | ----------- |
| `POST` | `/upload` | Upload a PDF, run the full verification pipeline, persist evidence, and return the verdict + artifacts. |
| `GET`  | `/certificate/{id}` | Retrieve the aggregated verification record (certificate, OCR, metadata, QR, tamper, authenticity, trust score). |

## Development Status

This is a scaffolded project with the following implemented:
- ✅ Project structure
- ✅ FastAPI backend with routers
- ✅ MongoDB models and database connection
- ✅ Next.js frontend with Tailwind CSS
- ✅ Basic UI pages and components
- ✅ API client utilities

**TODO**: Implement the actual core functionality in service modules:
- PDF to PNG conversion
- OCR extraction
- Metadata parsing
- QR code detection
- Tamper detection algorithms
- Trust score calculation logic

## License

MIT

