# OutreachFlow

A professional bulk email outreach tool with Gmail API integration.

## Features

- 📧 Send emails one by one (not in bulk) to avoid spam filters
- ⏱️ Configurable delay between emails (30-60 seconds)
- 🔐 OAuth 2.0 authentication with Gmail
- 📊 Track email sending status and history
- 🛡️ Safe for Gmail's sending limits
- 💼 Clean, professional UI

## Project Structure

```
├── backend/                 # Node.js Express API
│   ├── src/
│   │   ├── config/         # Database & OAuth configuration
│   │   ├── controllers/    # Request handlers
│   │   ├── models/         # MongoDB schemas
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   └── server.js       # Entry point
│   └── package.json
│
└── frontend/               # React + Vite
  
```

## Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Google Cloud Console project with Gmail API enabled

## Setup

### 1. Google Cloud Console Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable the **Gmail API**
4. Go to **Credentials** → **Create Credentials** → **OAuth client ID**
5. Configure OAuth consent screen if prompted
6. Select **Web application**
7. Add authorized redirect URI: `http://localhost:5000/api/auth/google/callback`
8. Copy the **Client ID** and **Client Secret**

### 2. Backend Setup

```bash
cd backend

# Install dependencies
pnpm install

# Configure environment
cp .env.example .env

# Edit .env with your Google credentials
# GOOGLE_CLIENT_ID=your_client_id
# GOOGLE_CLIENT_SECRET=your_client_secret

# Start server
pnpm dev
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
pnpm install

# Start development server
pnpm dev
```

### 4. MongoDB

Make sure MongoDB is running locally on port 27017, or update `MONGODB_URI` in `.env`.

## Usage

1. Open http://localhost:5173 in your browser
2. Click **Connect Gmail Account** to authenticate
3. Enter email addresses (comma-separated)
4. Fill in subject and body
5. Click **Send Emails**
6. Confirm the sending

## API Endpoints

### Authentication

- `GET /api/auth/google` - Get OAuth URL
- `GET /api/auth/google/callback` - OAuth callback
- `GET /api/auth/status` - Check authentication status
- `POST /api/auth/disconnect` - Disconnect Gmail account

### Emails

- `POST /api/emails/send` - Send bulk emails
- `GET /api/emails/batch/:batchId` - Get batch status
- `GET /api/emails/batches` - Get recent batches

## Configuration

Environment variables in `.env`:

| Variable               | Description                       | Default                                        |
| ---------------------- | --------------------------------- | ---------------------------------------------- |
| `PORT`                 | Server port                       | 5000                                           |
| `MONGODB_URI`          | MongoDB connection string         | mongodb://localhost:27017/outreachflow         |
| `GOOGLE_CLIENT_ID`     | OAuth client ID                   | -                                              |
| `GOOGLE_CLIENT_SECRET` | OAuth client secret               | -                                              |
| `GOOGLE_REDIRECT_URI`  | OAuth callback URL                | http://localhost:5000/api/auth/google/callback |
| `EMAIL_DELAY_MIN`      | Minimum delay between emails (ms) | 30000                                          |
| `EMAIL_DELAY_MAX`      | Maximum delay between emails (ms) | 60000                                          |
| `FRONTEND_URL`         | Frontend URL for CORS             | http://localhost:5173                          |

## Gmail Sending Limits

Gmail has daily sending limits:

- Free Gmail: ~500 emails/day
- Google Workspace: ~2000 emails/day

This tool respects these limits by:

- Sending emails one at a time
- Adding random delays (30-60 seconds)
- Mimicking human-like behavior

## License

MIT
