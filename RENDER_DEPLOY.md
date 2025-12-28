# Deploying Neon Slots 777 on Render

## Prerequisites
- A Render account (https://render.com)
- Your code pushed to GitHub or GitLab

## Option 1: Using Render Blueprint (Recommended)

1. Push this repository to GitHub/GitLab
2. Go to https://render.com and click "New" → "Blueprint"
3. Connect your repository
4. Render will auto-detect `render.yaml` and configure the service
5. Add your `DATABASE_URL` environment variable when prompted
6. Click "Apply" to deploy

## Option 2: Manual Setup

### Step 1: Create a PostgreSQL Database

1. In Render dashboard, click "New" → "PostgreSQL"
2. Choose a name and region
3. Select your plan (Free tier available)
4. Click "Create Database"
5. Copy the "External Database URL" for the next step

### Step 2: Create the Web Service

1. Click "New" → "Web Service"
2. Connect your GitHub/GitLab repository
3. Configure the service:
   - **Name**: neon-slots-777 (or your preferred name)
   - **Region**: Choose closest to your users
   - **Branch**: main
   - **Runtime**: Python 3
   - **Build Command**: `pip install -r render_requirements.txt && npm install && npm run build`
   - **Start Command**: `cd server_python && uvicorn main:app --host 0.0.0.0 --port $PORT`

### Step 3: Add Environment Variables

1. Go to "Environment" tab
2. Add the following variable:
   - **Key**: `DATABASE_URL`
   - **Value**: Your PostgreSQL connection string from Step 1

### Step 4: Deploy

1. Click "Create Web Service"
2. Wait for the build to complete (5-10 minutes)
3. Your app will be available at `https://your-app-name.onrender.com`

## Troubleshooting

### Database Connection Issues
- Ensure your `DATABASE_URL` starts with `postgresql://` (not `postgres://`)
- Some providers require `?sslmode=require` at the end

### Build Failures
- Check that Node.js and Python are both available
- Verify all files are committed to your repository

### App Not Loading
- Check the Render logs for errors
- Ensure the frontend was built successfully during deployment

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| DATABASE_URL | Yes | PostgreSQL connection string |
| PORT | No | Auto-set by Render |
