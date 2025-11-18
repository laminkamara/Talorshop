# Tailor Shop - React Native Mobile Application

A comprehensive mobile application for managing a tailor shop business, built with React Native and Expo. This app provides features for both customers and administrators to manage orders, products, measurements, bookings, and communications.

## 📱 Features

### Customer Features
- Browse and search catalog items
- Place and track orders
- Manage personal measurements
- Book appointments with the tailor
- Real-time messaging with admin
- View notifications
- Profile management

### Admin Features
- Dashboard with analytics
- Manage product catalog (with image upload)
- View and manage customer orders
- Customer management
- View all bookings
- Respond to customer messages
- System notifications

## 🛠️ Technologies Used

- **React Native** - Mobile framework
- **Expo** - Development platform
- **TypeScript** - Type safety
- **Supabase** - Backend (PostgreSQL database, Authentication, Storage)
- **React Navigation** - Navigation
- **React Native Paper** - UI components
- **Expo Image Picker** - Image selection

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **npm** or **yarn** - Comes with Node.js
- **Expo CLI** - Will be installed globally
- **Git** - [Download](https://git-scm.com/)
- **Supabase Account** - [Sign up](https://supabase.com/) (free tier available)

### For Mobile Development:
- **Expo Go App** - Available on [iOS App Store](https://apps.apple.com/app/expo-go/id982107779) or [Google Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)
- **Android Studio** (for Android development) - [Download](https://developer.android.com/studio)
- **Xcode** (for iOS development, macOS only) - Available on Mac App Store

## 🚀 Installation & Setup

### Step 1: Clone the Repository

```bash
git clone <your-repository-url>
cd Talorshop
```

### Step 2: Install Dependencies

```bash
npm install
```

Or if you prefer yarn:

```bash
yarn install
```

### Step 3: Install Expo CLI Globally (if not already installed)

```bash
npm install -g expo-cli
```

### Step 4: Set Up Environment Variables

1. Create a `.env` file in the root directory of the project:

```bash
touch .env
```

2. Add the following environment variables to your `.env` file:

```env
# Supabase Configuration
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

**Where to find these values:**
- Go to your [Supabase Dashboard](https://app.supabase.com/)
- Select your project
- Go to **Settings** → **API**
- Copy the **Project URL** and paste it as `EXPO_PUBLIC_SUPABASE_URL`
- Copy the **anon/public** key and paste it as `EXPO_PUBLIC_SUPABASE_ANON_KEY`

**Example `.env` file:**
```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

> **Important:** 
> - Never commit your `.env` file to version control
> - The `.env` file should already be in `.gitignore`
> - Make sure to use the `EXPO_PUBLIC_` prefix for environment variables in Expo

### Step 5: Set Up Supabase Database

#### Option A: Using Supabase Dashboard (Recommended for beginners)

1. **Create a new Supabase project:**
   - Go to [Supabase Dashboard](https://app.supabase.com/)
   - Click "New Project"
   - Fill in project details and wait for provisioning

2. **Set up the database schema:**
   - Go to **SQL Editor** in your Supabase dashboard
   - You'll need to create the following tables:
     - `users` - User profiles
     - `catalogs` - Product catalog
     - `orders` - Customer orders
     - `order_items` - Order line items
     - `measurements` - Customer measurements
     - `bookings` - Appointment bookings
     - `conversations` - Chat conversations
     - `messages` - Chat messages
     - `notifications` - User notifications
     - `inventory` - Inventory management

3. **Set up Row Level Security (RLS) policies:**
   - Enable RLS on all tables
   - Create policies for admin and customer access
   - Ensure proper authentication checks

4. **Set up Storage:**
   - Go to **Storage** in Supabase dashboard
   - Create a bucket named `catalog-images`
   - Set up storage policies for public read and authenticated write

5. **Set up Authentication:**
   - Go to **Authentication** → **Settings**
   - Enable Email provider
   - Configure email templates if needed

#### Option B: Using SQL Scripts (For advanced users)

If you have SQL migration scripts, you can run them in the Supabase SQL Editor:

1. Go to **SQL Editor** in Supabase dashboard
2. Create a new query
3. Paste your SQL script
4. Run the query

> **Note:** The database schema and RLS policies need to be set up before the app can function properly. Contact the project maintainer for the complete database schema if not included in the repository.

### Step 6: Configure Supabase Storage

1. In Supabase Dashboard, go to **Storage**
2. Create a new bucket named `catalog-images`
3. Set the bucket to **Public** (or configure appropriate policies)
4. Add storage policies:
   - **Public read access** for viewing images
   - **Authenticated write access** for admin uploads

### Step 7: Start the Development Server

```bash
npm start
```

Or:

```bash
expo start
```

This will open the Expo DevTools in your browser. You can then:

- Press `a` to open on Android emulator
- Press `i` to open on iOS simulator (macOS only)
- Scan the QR code with Expo Go app on your physical device
- Press `w` to open in web browser

### Step 8: Run on Specific Platform

```bash
# Android
npm run android

# iOS (macOS only)
npm run ios

# Web
npm run web
```

## 🔐 Test Login Credentials

After setting up the database with test data, you can use these credentials:

### Admin Account
- **Email:** `admin@tailorshop.com`
- **Password:** `admin123`

### Customer Accounts
- **Email:** `john.smith@example.com`
- **Password:** `customer123`

- **Email:** `sarah.johnson@example.com`
- **Password:** `customer123`

- **Email:** `michael.brown@example.com`
- **Password:** `customer123`

- **Email:** `emily.davis@example.com`
- **Password:** `customer123`

> **Security Note:** These are test credentials. Change all passwords in production!

## 📁 Project Structure

```
Talorshop/
├── App.tsx                 # Main application entry point
├── app.json               # Expo configuration
├── package.json           # Dependencies and scripts
├── tsconfig.json          # TypeScript configuration
├── babel.config.js        # Babel configuration
├── .env                   # Environment variables (not in git)
├── assets/                # Static assets (images, fonts, etc.)
│   └── images/
├── src/
│   ├── components/        # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Input.tsx
│   │   └── Loading.tsx
│   ├── context/           # React Context providers
│   │   ├── AuthContext.tsx
│   │   └── AppContext.tsx
│   ├── lib/               # Utility libraries
│   │   └── supabase.ts    # Supabase client configuration
│   ├── navigation/        # Navigation configuration
│   │   ├── RootNavigator.tsx
│   │   ├── AuthNavigator.tsx
│   │   ├── CustomerNavigator.tsx
│   │   ├── AdminNavigator.tsx
│   │   └── ...
│   ├── screens/           # Screen components
│   │   ├── WelcomeScreen.tsx
│   │   ├── LoginScreen.tsx
│   │   ├── RegisterScreen.tsx
│   │   ├── customer/      # Customer screens
│   │   │   ├── HomeScreen.tsx
│   │   │   ├── CatalogScreen.tsx
│   │   │   ├── OrdersScreen.tsx
│   │   │   └── ...
│   │   └── admin/         # Admin screens
│   │       ├── AdminDashboardScreen.tsx
│   │       ├── AdminCatalogScreen.tsx
│   │       └── ...
│   ├── services/          # API service layer
│   │   ├── products.ts
│   │   ├── orders.ts
│   │   ├── users.ts
│   │   ├── storage.ts
│   │   └── ...
│   ├── theme/             # Theme configuration
│   │   ├── index.ts
│   │   └── styles.ts
│   └── types/             # TypeScript type definitions
│       └── index.ts
└── node_modules/          # Dependencies (auto-generated)
```

## 🧪 Development Guidelines

### Code Style
- Use TypeScript for type safety
- Follow React Native best practices
- Use functional components with hooks
- Keep components small and focused

### Environment Variables
- Always use `EXPO_PUBLIC_` prefix for environment variables in Expo
- Never commit `.env` file to version control
- Document required environment variables in this README

### Database Changes
- Test all database queries locally before deploying
- Ensure RLS policies are properly configured
- Test with both admin and customer accounts

### Image Uploads
- Images are stored in Supabase Storage
- Admin can upload product images from the catalog screen
- Images are automatically optimized and served via CDN

## 🐛 Troubleshooting

### Issue: "Missing Supabase environment variables"
**Solution:** 
- Ensure `.env` file exists in the root directory
- Verify environment variable names start with `EXPO_PUBLIC_`
- Restart the Expo server after creating/updating `.env` file
- Run `npx expo start -c` to clear cache

### Issue: "Failed to connect to 8081"
**Solution:**
- Port 8081 might be in use by another process
- Kill the process: `npx kill-port 8081` (or manually find and kill the process)
- Restart Expo server

### Issue: Authentication not working
**Solution:**
- Verify Supabase URL and keys in `.env` file
- Check Supabase project is active
- Ensure email provider is enabled in Supabase Auth settings
- Check RLS policies allow authenticated users

### Issue: Images not loading
**Solution:**
- Verify `catalog-images` bucket exists in Supabase Storage
- Check storage bucket is set to public or has proper policies
- Verify image URLs are correct in the database

### Issue: Database connection errors
**Solution:**
- Verify Supabase project is active and not paused
- Check API keys are correct
- Ensure RLS policies are properly configured
- Verify table names match exactly (case-sensitive)

## 📝 Available Scripts

- `npm start` - Start Expo development server
- `npm run android` - Run on Android emulator/device
- `npm run ios` - Run on iOS simulator/device (macOS only)
- `npm run web` - Run in web browser

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is private and proprietary.

## 👥 Support

For issues and questions:
- Open an issue on GitHub
- Contact the development team

## 🔄 Updates & Maintenance

- Keep dependencies updated regularly
- Monitor Supabase usage and limits
- Review and update RLS policies as needed
- Test authentication flows periodically

---

**Happy Coding! 🚀**

