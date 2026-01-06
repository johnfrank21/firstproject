# Fade - The Modern, Safe Spin on Omegle

A beautiful, mobile-first video chat application with a unique "blur reveal" mechanic. Built with React, Supabase, and Daily.co.

## 🎨 Design Philosophy

**Cyber Noir Aesthetic**
- Deep black background (#050505)
- Neon blurple accents (#6d28d9)
- Minimalist, mysterious, premium vibe
- Smooth animations with Framer Motion

## ✨ Key Features

### The Blur Mechanic
The signature feature of Fade: video calls start with a 30px blur that gradually fades to clarity over 60 seconds, creating an engaging "mystery reveal" experience.

- **60-second automatic reveal**: Smooth, magical animation
- **45-second manual reveal**: Both users can choose to reveal early
- **Silky-smooth animations**: Powered by Framer Motion

### Real-time Matching
- Instant matching algorithm using Supabase Realtime
- Live online user count
- Automatic re-matching on disconnect

### Safety & Privacy
- No data storage beyond active sessions
- Automatic cleanup of old queue entries
- Permission-based camera/microphone access

## 🚀 Tech Stack

- **Frontend**: React 18 + Vite
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Database**: Supabase (PostgreSQL + Realtime)
- **Video**: Daily.co WebRTC
- **Icons**: Lucide React

## 📦 Installation

1. **Clone and install dependencies**
```bash
npm install
```

2. **Set up Supabase**

   a. Create a new project at [supabase.com](https://supabase.com)

   b. Run the SQL script in `SUPABASE_SETUP.sql` in your Supabase SQL Editor

   c. Enable Realtime for the `match_queue` table:
      - Go to Database > Replication
      - Toggle ON for `match_queue`

3. **Set up Daily.co**

   a. Create an account at [daily.co](https://www.daily.co)

   b. Get your API key from the dashboard

   c. Note: For production, you'll want to create rooms dynamically via their API. The current implementation uses a simple room naming pattern.

4. **Configure environment variables**

Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

Then fill in your credentials:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_DAILY_API_KEY=your-daily-api-key
```

5. **Run the development server**
```bash
npm run dev
```

## 🏗️ Project Structure

```
fade/
├── src/
│   ├── components/
│   │   ├── Lobby.jsx          # Home screen with "Find Match"
│   │   ├── Searching.jsx      # Waiting for match state
│   │   └── VideoCall.jsx      # Video chat with blur mechanic
│   ├── services/
│   │   └── matchingService.js # Supabase matching logic
│   ├── lib/
│   │   └── supabase.js        # Supabase client
│   ├── App.jsx                # Main app state manager
│   ├── index.css              # Global styles + Tailwind
│   └── main.jsx               # React entry point
├── SUPABASE_SETUP.sql         # Database schema
└── README.md                  # You are here!
```

## 🎯 How It Works

### Matching Flow

1. User enters display name and clicks "Find Match"
2. App inserts user into `match_queue` with status 'waiting'
3. App checks for other waiting users
4. If match found:
   - Generate unique `room_id`
   - Update both users to 'matched'
   - Join Daily.co video call
5. If no match:
   - Subscribe to Realtime updates
   - Wait for another user to match

### The Blur Animation

The blur effect uses Framer Motion's `useMotionValue` and `useTransform`:

```javascript
const blurValue = useMotionValue(30);
const blurFilter = useTransform(blurValue, (value) => `blur(${value}px)`);

// Animate from 30px to 0px over 60 seconds
animate(blurValue, 0, { duration: 60, ease: 'easeInOut' });
```

This creates a smooth, GPU-accelerated CSS filter animation that feels magical.

## 🔒 Security Considerations

### Implemented
- Row Level Security (RLS) on Supabase tables
- Permission checks for camera/microphone
- Automatic session cleanup
- No persistent user data

### Recommended for Production
- User authentication (optional anonymous mode)
- Rate limiting on matching
- Report/block functionality
- Content moderation
- HTTPS enforcement
- Daily.co room creation via secure API

## 🎨 Customization

### Colors
Edit `tailwind.config.js`:
```javascript
colors: {
  'cyber-black': '#050505',  // Background
  'neon-blurple': '#6d28d9', // Primary accent
}
```

### Blur Duration
Edit `VideoCall.jsx`:
```javascript
const BLUR_DURATION = 60;      // Seconds until full reveal
const REVEAL_ENABLED_AT = 45;  // When manual reveal unlocks
```

## 🐛 Troubleshooting

### "Permission Required" Error
- Make sure your browser has camera/microphone permissions
- Check that you're using HTTPS (required for WebRTC)
- Try a different browser (Chrome/Firefox recommended)

### Matching Doesn't Work
- Verify Supabase Realtime is enabled for `match_queue`
- Check your Supabase URL and key in `.env`
- Look for errors in browser console

### Video Doesn't Show
- Ensure Daily.co API key is set
- Check that room URLs are accessible
- Verify your firewall isn't blocking WebRTC

## 📝 License

MIT License - feel free to use this project however you'd like!

## 🙏 Credits

Built with:
- [React](https://react.dev)
- [Vite](https://vitejs.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Framer Motion](https://www.framer.com/motion/)
- [Supabase](https://supabase.com)
- [Daily.co](https://www.daily.co)
- [Lucide Icons](https://lucide.dev)

---

**Remember**: Be respectful. Be safe. Be kind. 💜
