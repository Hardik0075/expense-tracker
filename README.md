# Our Shared Wallet 💸

A beautiful, mobile-first web application for tracking shared expenses between couples. Built with vanilla JavaScript, Firebase, and modern web technologies - completely free to host and use!

## ✨ Features

- **💰 Expense Tracking**: Add and categorize daily expenses with notes
- **📊 Visual Analytics**: Interactive charts showing spending patterns and category breakdowns
- **📱 Mobile-First Design**: Responsive design optimized for mobile devices
- **🔐 Secure Authentication**: Firebase Authentication with email/password
- **📧 Automated Reports**: Monthly email reports sent automatically via GitHub Actions
- **🌙 Dark/Light Theme**: Toggle between beautiful light and dark themes
- **✅ To-Do Lists**: Shared checklist for planning and tasks
- **📝 Notes**: Sticky-note style messages for communication
- **🎯 Savings Goals**: Track progress towards financial goals
- **😊 Mood Tracker**: Daily emotion logging with visualizations
- **📸 Memories**: Photo gallery for shared moments
- **🌟 Mini Game**: Fun tap-to-catch stars game for entertainment

## 🚀 Quick Start

### Prerequisites

- A Firebase project (free tier)
- An EmailJS account (free tier)
- A GitHub repository for hosting and automation

### 1. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or use existing one
3. Enable **Authentication** with Email/Password provider
4. Enable **Firestore Database** in production mode
5. Get your Firebase configuration from Project Settings

### 2. Firestore Security Rules

Set up these security rules in your Firestore Database:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only access their own data
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Prevent unauthorized access
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

### 3. EmailJS Setup

1. Create account at [EmailJS](https://www.emailjs.com/)
2. Create an email service (Gmail, Outlook, etc.)
3. Create an email template with these variables:
   - `{{to_email}}` - Recipient email
   - `{{subject}}` - Email subject
   - `{{message}}` - Report content
   - `{{from_name}}` - Sender name
4. Note your Service ID, Template ID, and User ID

### 4. Configuration

The Firebase and EmailJS configurations are already embedded in the code. If you need to change them, update the values in `app.js`:

```javascript
// Firebase Configuration
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  // ... other config
};

// EmailJS Configuration
const EMAILJS_SERVICE_ID = "your-service-id";
const EMAILJS_TEMPLATE_ID = "your-template-id";
const EMAILJS_USER_ID = "your-user-id";
```

### 5. GitHub Actions Setup (Optional)

For automated monthly reports, set up these GitHub Secrets:

1. Go to your repository Settings → Secrets and Variables → Actions
2. Add these secrets:
   - `FIREBASE_PROJECT_ID`: Your Firebase project ID
   - `FIREBASE_PRIVATE_KEY`: Service account private key
   - `FIREBASE_CLIENT_EMAIL`: Service account email
   - `EMAILJS_SERVICE_ID`: Your EmailJS service ID
   - `EMAILJS_TEMPLATE_ID`: Your EmailJS template ID
   - `EMAILJS_USER_ID`: Your EmailJS user ID

To get Firebase service account credentials:
1. Go to Firebase Console → Project Settings → Service Accounts
2. Generate new private key
3. Use the downloaded JSON file values

## 🌐 Deployment Options

### Option 1: Netlify (Recommended)

1. Fork this repository
2. Connect your GitHub account to [Netlify](https://netlify.com)
3. Deploy from your repository
4. Your app will be live at `https://your-app-name.netlify.app`

### Option 2: Vercel

1. Fork this repository
2. Connect your GitHub account to [Vercel](https://vercel.com)
3. Import your repository
4. Deploy automatically

### Option 3: GitHub Pages

1. Fork this repository
2. Go to repository Settings → Pages
3. Select source: Deploy from a branch
4. Choose `main` branch and `/ (root)` folder
5. Your app will be live at `https://username.github.io/repository-name`

## 📱 Usage Guide

### Getting Started

1. **Register**: Create an account with your email and password
2. **Add Expenses**: Use the spending tracker to log daily expenses
3. **View Dashboard**: Check your spending totals and visual analytics
4. **Explore Features**: Try the additional features like notes, goals, and mood tracking

### Adding Expenses

1. Navigate to the "Spending" tab
2. Fill in the date, amount, category, and optional note
3. Click "Add Spending" to save
4. View recent expenses below the form

### Monthly Reports

- Reports are automatically generated on the last day of each month
- You can manually trigger a report from the dashboard
- Reports include spending summary, category breakdown, and recent transactions
- Data is archived after report generation to keep the app fast

### Additional Features

- **To-Do Lists**: Plan shared tasks and goals
- **Notes**: Leave messages for each other
- **Savings Goals**: Track progress towards financial targets
- **Mood Tracker**: Log daily emotions and see patterns
- **Memories**: Store photos and moments together
- **Mini Game**: Play the star-catching game for fun

## 🎨 Customization

### Themes

The app includes light and dark themes. Users can toggle between them using the theme button in the header.

### Categories

You can modify spending categories by editing the category options in `index.html`:

```html
<select id="spending-category" required>
  <option value="">Select category</option>
  <option value="Food">🍽️ Food</option>
  <option value="Transport">🚗 Transport</option>
  <!-- Add your custom categories here -->
</select>
```

### Colors

Customize the color scheme by modifying CSS variables in `styles.css`:

```css
:root {
  --primary-color: #6c5ce7;
  --secondary-color: #a29bfe;
  --accent-color: #fd79a8;
  /* Modify these colors to match your preference */
}
```

## 🔧 Development

### Local Development

1. Clone the repository
2. Open `index.html` in a web browser
3. Or use a local server:
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Using Node.js
   npx serve .
   ```

### File Structure

```
our-shared-wallet/
├── index.html          # Main HTML file
├── styles.css          # All CSS styles
├── app.js             # Main JavaScript application
├── scripts/
│   └── monthly-report.js  # GitHub Actions script
├── .github/
│   └── workflows/
│       └── monthly-report.yml  # Automated reports
└── README.md          # This file
```

## 🔒 Security & Privacy

- **Data Encryption**: All data is stored securely in Firebase Firestore
- **Authentication**: Secure email/password authentication via Firebase Auth
- **Access Control**: Users can only access their own data
- **No Tracking**: No analytics or tracking scripts included
- **HTTPS**: Deployed apps automatically use HTTPS encryption

## 💰 Cost Breakdown

This app is designed to be **completely free** to run:

- **Firebase**: Free tier includes 50K reads/writes per day
- **EmailJS**: Free tier includes 200 emails per month
- **GitHub Actions**: 2000 minutes per month free
- **Hosting**: Netlify/Vercel/GitHub Pages all have generous free tiers

## 🐛 Troubleshooting

### Common Issues

**Authentication not working:**
- Check Firebase configuration in `app.js`
- Ensure Email/Password provider is enabled in Firebase Console
- Verify your domain is authorized in Firebase Authentication settings

**Charts not displaying:**
- Ensure Chart.js CDN is loading properly
- Check browser console for JavaScript errors
- Try refreshing the page

**Monthly reports not sending:**
- Verify EmailJS configuration and template setup
- Check GitHub Actions secrets are correctly set
- Ensure Firebase service account has proper permissions

**App not loading:**
- Check all CDN links are accessible
- Verify Firebase project is active
- Check browser console for errors

### Getting Help

1. Check the browser console for error messages
2. Verify all configurations are correct
3. Test with a fresh Firebase project
4. Create an issue in the GitHub repository

## 🤝 Contributing

Contributions are welcome! Please feel free to submit pull requests or create issues for bugs and feature requests.

### Development Guidelines

1. Follow the existing code style
2. Test thoroughly on mobile devices
3. Ensure accessibility standards are met
4. Update documentation for new features

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- **Firebase** for backend services
- **EmailJS** for email functionality
- **Chart.js** for beautiful charts
- **Poppins Font** for typography
- **GitHub Actions** for automation

---

Built with ❤️ for couples who want to manage their finances together without breaking the bank!
