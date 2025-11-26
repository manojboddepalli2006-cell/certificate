# Quick Start Guide

## Prerequisites

- Python 3.9+ installed
- Node.js 18+ and npm installed
- MongoDB Atlas account (or local MongoDB instance)
- AWS account (for S3 storage - optional for development)

## Backend Setup (5 minutes)

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create and activate virtual environment:**
   ```bash
   python -m venv venv
   # Windows:
   venv\Scripts\activate
   # Mac/Linux:
   source venv/bin/activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment:**
   ```bash
   # Copy the example file
   cp env.example .env
   
   # Edit .env with your MongoDB connection string
   # MONGODB_URL=mongodb+srv://username:password@cluster.mongodb.net/...
   ```

5. **Run the server:**
   ```bash
   python main.py
   # Or: uvicorn main:app --reload
   ```

   Backend will be available at: `http://localhost:8000`
   API docs at: `http://localhost:8000/docs`

## Frontend Setup (3 minutes)

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment (optional):**
   ```bash
   # Create .env.local file
   echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local
   ```

4. **Run development server:**
   ```bash
   npm run dev
   ```

   Frontend will be available at: `http://localhost:3000`

## Testing the Setup

1. Open `http://localhost:3000` in your browser
2. Click "Upload Certificate" or navigate to `/upload`
3. Upload a PDF certificate file
4. View the certificate details and trust score

## Next Steps

1. **Implement Core Services:**
   - Complete PDF to PNG conversion in `backend/app/services/pdf_converter.py`
   - Implement OCR extraction in `backend/app/services/ocr_service.py`
   - Add metadata parsing in `backend/app/services/metadata_parser.py`
   - Implement QR code detection in `backend/app/services/qr_detector.py`
   - Add tamper detection in `backend/app/services/tamper_detector.py`
   - Complete trust score calculation in `backend/app/services/trust_calculator.py`

2. **Configure S3 Storage:**
   - Add AWS credentials to `.env`
   - Implement file uploads in `backend/app/services/storage.py`

3. **Add Authentication:**
   - Implement JWT authentication
   - Add user login/logout endpoints
   - Protect API routes

4. **Enhance Frontend:**
   - Add loading states and error handling
   - Implement real-time updates
   - Add charts and visualizations
   - Improve UI/UX

## Troubleshooting

### Backend Issues

- **MongoDB Connection Error:** Check your `MONGODB_URL` in `.env`
- **Import Errors:** Make sure virtual environment is activated
- **Port Already in Use:** Change port in `main.py` or kill existing process

### Frontend Issues

- **API Connection Error:** Check `NEXT_PUBLIC_API_URL` in `.env.local`
- **Build Errors:** Delete `node_modules` and `.next`, then `npm install` again
- **TypeScript Errors:** Run `npm run lint` to see detailed errors

## Development Tips

- Use FastAPI's automatic docs at `/docs` to test API endpoints
- Enable hot reload for both frontend and backend during development
- Check MongoDB Atlas dashboard to verify data is being stored
- Use browser DevTools to debug frontend issues

