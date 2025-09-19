# DJ Buddy MCP Server Deployment Guide

## Prerequisites

1. **GitHub Account**: For repository hosting
2. **Railway Account**: For deployment hosting
3. **ElevenLabs Account**: For API access

## Step 1: Create GitHub Repository

1. Go to [GitHub](https://github.com) and create a new repository:
   - Repository name: `djbuddy-mcp-server`
   - Description: `DJ Buddy MCP Server for ElevenLabs integration`
   - Set to Private (recommended)
   - Do NOT initialize with README (we already have one)

2. After creating the repository, copy the remote URL (it will look like):
   ```
   https://github.com/YOUR_USERNAME/djbuddy-mcp-server.git
   ```

3. Add the remote origin to your local repository:
   ```bash
   cd /Users/nikolaimalozemov/djbuddy/djbuddy/servers/mcp
   git remote add origin https://github.com/YOUR_USERNAME/djbuddy-mcp-server.git
   git branch -M main
   git push -u origin main
   ```

## Step 2: Deploy to Railway

### Option A: GitHub Integration (Recommended)

1. Go to [Railway](https://railway.app) and sign in
2. Click "New Project"
3. Select "Deploy from GitHub repo"
4. Connect your GitHub account and select the `djbuddy-mcp-server` repository
5. Railway will automatically detect the Node.js project

### Option B: CLI Deployment

1. Install Railway CLI:
   ```bash
   npm install -g @railway/cli
   ```

2. Login to Railway:
   ```bash
   railway login
   ```

3. Deploy from the project directory:
   ```bash
   cd /Users/nikolaimalozemov/djbuddy/djbuddy/servers/mcp
   railway deploy
   ```

## Step 3: Configure Environment Variables

In your Railway project dashboard, go to Variables and add:

### Required Variables
```
ELEVENLABS_API_KEY=your_elevenlabs_api_key_here
CONVERSATION_AGENT_ID=your_agent_id_here
NODE_ENV=production
```

### Optional Variables (with defaults)
```
PORT=3001
CORS_ORIGINS=https://*.elevenlabs.io,https://api.elevenlabs.io
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW=900000
```

## Step 4: Verify Deployment

1. Railway will provide a deployment URL like: `https://djbuddy-mcp-server-production.up.railway.app`

2. Test the deployment:
   ```bash
   curl https://your-railway-url.railway.app/api/health
   ```

3. Expected response:
   ```json
   {
     "success": true,
     "data": {
       "service": "DJ Buddy MCP Server",
       "version": "1.0.0",
       "status": "healthy",
       "timestamp": "2024-09-20T00:00:00.000Z"
     }
   }
   ```

4. Test MCP endpoints:
   ```bash
   # Check MCP tools
   curl https://your-railway-url.railway.app/mcp/tools

   # Check MCP initialization
   curl https://your-railway-url.railway.app/mcp/initialize
   ```

## Step 5: Configure ElevenLabs Integration

1. In your ElevenLabs dashboard, add the MCP server:
   - Server URL: `https://your-railway-url.railway.app/mcp`
   - Transport: HTTP Streamable
   - Authentication: Add your API key if required

2. Test the tools in ElevenLabs playground

## Troubleshooting

### Common Issues

1. **Build Fails**: Check that all required files are committed to Git
2. **Server Won't Start**: Verify environment variables are set correctly
3. **CORS Errors**: Update CORS_ORIGINS to include your domain
4. **API Errors**: Verify ELEVENLABS_API_KEY is valid

### Logs

Check Railway deployment logs in the dashboard for detailed error information.

### Local Testing

Before deploying, always test locally:
```bash
npm run build
npm start
```

## Environment Variables Reference

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `ELEVENLABS_API_KEY` | Your ElevenLabs API key | Yes | - |
| `CONVERSATION_AGENT_ID` | Your ElevenLabs agent ID | Yes | - |
| `NODE_ENV` | Environment (development/production) | No | development |
| `PORT` | Server port | No | 3001 |
| `CORS_ORIGINS` | Allowed CORS origins (comma-separated) | No | localhost origins |
| `RATE_LIMIT_MAX` | Max requests per window | No | 100 |
| `RATE_LIMIT_WINDOW` | Rate limit window in ms | No | 900000 |

## Support

For issues with deployment, check:
1. Railway deployment logs
2. GitHub repository commits
3. Environment variable configuration
4. ElevenLabs API key validity