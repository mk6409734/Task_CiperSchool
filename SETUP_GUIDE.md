# Quick Setup Guide - MohitSQLStudio

## 🚀 Quick Start (5 Minutes)

### Prerequisites Check
```bash
node --version    # Should be v18+
npm --version     # Should be v9+
psql --version    # PostgreSQL should be installed
mongod --version  # MongoDB should be installed (or use Atlas)
```

### Step 1: Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend (in new terminal)
cd frontend
npm install
```

### Step 2: Setup Databases

#### PostgreSQL
```bash
# Login to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE sql_sandbox;

# Exit
\q
```

#### MongoDB
Option A: Local
```bash
# Start MongoDB (if not running)
mongod
```

Option B: MongoDB Atlas
- Go to https://www.mongodb.com/cloud/atlas
- Create free cluster
- Get connection string

### Step 3: Configure Environment Variables

#### Backend `.env`
```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:
```env
PORT=5000
NODE_ENV=development

PG_HOST=localhost
PG_PORT=5432
PG_DATABASE=sql_sandbox
PG_USER=postgres
PG_PASSWORD=your_password_here

MONGODB_URI=mongodb://localhost:27017/MohitSQLStudio
# OR for Atlas:
# MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/MohitSQLStudio

OPENAI_API_KEY=sk-your-openai-key-here

FRONTEND_URL=http://localhost:3000
```

#### Frontend `.env`
```bash
cd frontend
cp .env.example .env
```

Edit `frontend/.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### Step 4: Seed Database

```bash
cd backend
npm run seed
```

Expected output:
```
🌱 Starting database seeding...

Creating PostgreSQL tables and inserting sample data...
✓ PostgreSQL tables and data created successfully
Connecting to MongoDB...
✓ Connected to MongoDB
✓ Inserted 5 sample assignments

✅ Database seeding completed successfully!

Sample data created:
- 8 customers
- 8 orders
- 5 SQL assignments
```

### Step 5: Start the Application

#### Terminal 1 - Backend
```bash
cd backend
npm run dev
```

You should see:
```
✓ Connected to PostgreSQL sandbox database
✓ Connected to MongoDB

🚀 Server is running on port 5000
📍 API: http://localhost:5000
🌐 Frontend: http://localhost:3000
```

#### Terminal 2 - Frontend
```bash
cd frontend
npm start
```

Browser will automatically open to `http://localhost:3000`

## ✅ Verification

### Test Backend API
```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "status": "OK",
  "message": "MohitSQLStudio API is running",
  "timestamp": "2024-..."
}
```

### Test Assignments Endpoint
```bash
curl http://localhost:5000/api/assignments
```

Should return list of 5 assignments.

### Test Frontend
1. Open http://localhost:3000
2. Should see assignment list
3. Click any assignment
4. Try executing a query: `SELECT * FROM customers;`

## 🐛 Troubleshooting

### PostgreSQL Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solution:**
```bash
# Start PostgreSQL
sudo service postgresql start
# or on macOS:
brew services start postgresql
```

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```

**Solution:**
```bash
# Start MongoDB
sudo service mongod start
# or on macOS:
brew services start mongodb-community
```

### OpenAI API Error
```
Error: Incorrect API key provided
```

**Solution:**
- Get API key from https://platform.openai.com/api-keys
- Update `OPENAI_API_KEY` in `backend/.env`
- Restart backend server

### Frontend CORS Error
```
Access to XMLHttpRequest has been blocked by CORS policy
```

**Solution:**
- Ensure backend is running on port 5000
- Check `FRONTEND_URL` in `backend/.env` is set to `http://localhost:3000`
- Restart both servers

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```

**Solution:**
```bash
# Find process using port 5000
lsof -i :5000
# Kill the process
kill -9 <PID>
# Or use different port in .env
```

## 📝 Common Commands

```bash
# Backend
npm start          # Start production server
npm run dev        # Start development server with nodemon
npm run seed       # Seed database with sample data

# Frontend
npm start          # Start development server
npm run build      # Build for production
npm test           # Run tests
```

## 🎯 Next Steps

1. **Try the Sample Assignments**
   - Start with "Select All Customers" (Easy)
   - Progress to "Join Orders with Customers" (Medium)

2. **Test the Hint Feature**
   - Click "Get Hint" button
   - See how LLM provides guidance without solutions

3. **Explore the Code**
   - Review `backend/routes/` for API endpoints
   - Check `frontend/src/pages/` for React components
   - Examine `backend/utils/queryValidator.js` for security

4. **Customize**
   - Add your own SQL assignments in seed script
   - Modify styling in `.scss` files
   - Extend API with new features

## 🎓 Learning Resources

- **SQL Tutorial**: https://www.w3schools.com/sql/
- **React Docs**: https://react.dev/
- **Express.js**: https://expressjs.com/
- **Monaco Editor**: https://microsoft.github.io/monaco-editor/
- **SCSS Guide**: https://sass-lang.com/guide

## 📞 Need Help?

1. Check the main README.md for detailed documentation
2. Review the code comments
3. Check the DATA_FLOW_DIAGRAM_INSTRUCTIONS.md
4. Contact: support@cipherschools.com

---

**Estimated Setup Time**: 5-10 minutes (excluding API key acquisition)

**Ready to start?** Follow the steps above and you'll be running MohitSQLStudio in no time! 🚀
