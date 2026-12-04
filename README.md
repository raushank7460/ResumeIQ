# ResumeAI — AI-Powered Resume Analyzer (MERN + AI)

A clean, minimal full-stack MERN application focused on AI-powered resume analysis, section-wise scoring, and estimated ATS compatibility evaluation.

## Project Structure

- `backend/` — Express.js + MongoDB/Mongoose REST API, JWT cookie authentication, PDF/DOCX extraction (`pdf-parse`, `mammoth`), and Gemini/OpenAI integration
- `frontend/` — React + Vite + Tailwind CSS client with dark mode default, light mode toggle, authentication, drag-and-drop resume uploader, results view, and user dashboard

## Setup & Running Locally

### 1. Backend
```bash
cd backend
npm install
```
Configure `backend/.env` (already created from `backend/.env.example`):
- `MONGO_URI`: Your MongoDB connection string (e.g. `mongodb://127.0.0.1:27017/resumeai` or MongoDB Atlas URI)
- `JWT_SECRET`: A strong random secret string
- `GEMINI_API_KEY`: Your Google Gemini API key (or set `AI_PROVIDER=openai` and `OPENAI_API_KEY`)

Start the backend server:
```bash
node server.js 
```
Run backend API tests:
```bash
npm test
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
The Vite dev server runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

<!-- Add chatbot -->
<!-- resume matching -->
