# Quick Setup Guide for Fade

Follow these steps to get Fade up and running.

## 1. Install Dependencies

```bash
npm install
```

## 2. Supabase Setup (5 minutes)

### A. Create Project
1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Choose a name (e.g., "fade-app")
4. Set a secure database password
5. Select your region
6. Wait for project to initialize

### B. Run SQL Script
1. In your Supabase dashboard, go to **SQL Editor**
2. Click "New query"
3. Copy and paste the entire contents of `SUPABASE_SETUP.sql`
4. Click "Run" or press Ctrl+Enter

### C. Enable Realtime
1. Go to **Database** → **Replication**
2. Find the `match_queue` table
3. Toggle the switch to **ON**

### D. Get API Credentials
1. Go to **Settings** → **API**
2. Copy your **Project URL** (looks like `https://xxxxx.supabase.co`)
3. Copy your **anon/public** key (long string starting with `eyJ...`)

## 3. Daily.co Setup (3 minutes)

### A. Create Account
1. Go to [daily.co](https://www.daily.co)
2. Sign up for a free account
3. Verify your email

### B. Get API Key
1. Go to the **Developers** tab
2. Find your **API Key**
3. Copy it for the next step

**Note**: For production, you'll want to:
- Create rooms dynamically via Daily.co's API
- Set up proper room management
- Configure room settings (max participants, etc.)

For development, the app uses a simple room naming pattern.

## 4. Configure Environment Variables

1. Copy the example file:
```bash
cp .env.example .env
```

2. Edit `.env` and add your credentials:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...your-long-key-here
VITE_DAILY_API_KEY=your-daily-api-key-here
```

## 5. Run the App

```bash
npm run dev
```

Open your browser to `http://localhost:5173`

## Testing Locally

To test the matching functionality:

1. Open two browser windows side-by-side
2. In both windows, go to `http://localhost:5173`
3. Enter different display names
4. Click "Find Match" in both windows
5. They should match and connect!

**Important**:
- For video to work locally, you may need to allow camera/mic permissions
- Some browsers require HTTPS for WebRTC. Use `localhost` or set up HTTPS locally
- Open the browser console to see connection logs

## Production Deployment

### Recommended Platforms
- **Vercel** (easiest for Vite apps)
- **Netlify**
- **Railway**
- **Render**

### Pre-deployment Checklist
- [ ] Set environment variables in your hosting platform
- [ ] Enable HTTPS (required for camera/microphone)
- [ ] Update Daily.co room creation to use API (not just naming pattern)
- [ ] Consider adding authentication
- [ ] Set up proper error tracking (Sentry, etc.)
- [ ] Add analytics (optional)

### Daily.co Production Setup

For production, modify `src/components/VideoCall.jsx` to create rooms via API:

```javascript
// Instead of using a simple room URL pattern:
const dailyRoomUrl = `https://fade.daily.co/${roomId}`;

// Create rooms dynamically:
const response = await fetch('https://api.daily.co/v1/rooms', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${VITE_DAILY_API_KEY}`,
  },
  body: JSON.stringify({
    name: roomId,
    privacy: 'private',
    properties: {
      max_participants: 2,
      enable_screenshare: false,
      enable_chat: false,
    },
  }),
});

const room = await response.json();
const dailyRoomUrl = room.url;
```

## Troubleshooting

### Issue: "Supabase client error"
**Solution**: Check that your `.env` file has the correct Supabase URL and anon key.

### Issue: "Camera not working"
**Solution**:
- Check browser permissions
- Make sure you're using `localhost` or HTTPS
- Try Chrome or Firefox

### Issue: "No match found"
**Solution**:
- Verify Realtime is enabled for `match_queue`
- Check Supabase logs in the dashboard
- Open browser console to see errors

### Issue: "Video connection fails"
**Solution**:
- Verify Daily.co API key is set
- Check your firewall settings
- Try disabling VPN/proxy

## Support

If you run into issues:
1. Check the browser console for errors
2. Check Supabase logs in the dashboard
3. Verify all environment variables are set correctly
4. Make sure you ran the SQL script completely

---

Happy coding! 🚀
