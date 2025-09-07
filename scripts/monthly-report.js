const admin = require('firebase-admin');
const fetch = require('node-fetch');

// Initialize Firebase Admin
const serviceAccount = {
  type: "service_account",
  project_id: process.env.FIREBASE_PROJECT_ID,
  private_key: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
  client_email: process.env.FIREBASE_CLIENT_EMAIL,
};

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: process.env.FIREBASE_PROJECT_ID
});

const db = admin.firestore();

// EmailJS configuration
const EMAILJS_SERVICE_ID = process.env.EMAILJS_SERVICE_ID;
const EMAILJS_TEMPLATE_ID = process.env.EMAILJS_TEMPLATE_ID;
const EMAILJS_USER_ID = process.env.EMAILJS_USER_ID;

async function generateMonthlyReports() {
  try {
    console.log('Starting monthly report generation...');
    
    // Get current month key
    const now = new Date();
    const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    console.log(`Generating reports for month: ${monthKey}`);
    
    // Get all users
    const usersSnapshot = await db.collection('users').get();
    
    if (usersSnapshot.empty) {
      console.log('No users found');
      return;
    }
    
    const reportPromises = [];
    
    usersSnapshot.forEach(userDoc => {
      reportPromises.push(generateUserReport(userDoc.id, monthKey));
    });
    
    // Process all user reports
    const results = await Promise.allSettled(reportPromises);
    
    let successCount = 0;
    let errorCount = 0;
    
    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        successCount++;
        console.log(`Report ${index + 1}: Success`);
      } else {
        errorCount++;
        console.error(`Report ${index + 1}: Error -`, result.reason);
      }
    });
    
    console.log(`Monthly report generation completed:`);
    console.log(`- Successful reports: ${successCount}`);
    console.log(`- Failed reports: ${errorCount}`);
    
  } catch (error) {
    console.error('Error in monthly report generation:', error);
    process.exit(1);
  }
}

async function generateUserReport(userId, monthKey) {
  try {
    console.log(`Generating report for user: ${userId}`);
    
    // Get user's spendings for the month
    const spendingsRef = db.collection('users').doc(userId).collection('spendings');
    const snapshot = await spendingsRef.where('monthKey', '==', monthKey).get();
    
    if (snapshot.empty) {
      console.log(`No spendings found for user ${userId} in month ${monthKey}`);
      return;
    }
    
    // Process spending data
    let totalAmount = 0;
    const categoryTotals = {};
    const transactions = [];
    
    snapshot.forEach(doc => {
      const data = doc.data();
      const amount = parseFloat(data.amount);
      
      totalAmount += amount;
      
      if (categoryTotals[data.category]) {
        categoryTotals[data.category] += amount;
      } else {
        categoryTotals[data.category] = amount;
      }
      
      transactions.push({
        date: data.date,
        category: data.category,
        amount: amount,
        note: data.note || ''
      });
    });
    
    // Sort transactions by date (most recent first)
    transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Generate report content
    const reportContent = generateReportContent(monthKey, totalAmount, categoryTotals, transactions);
    
    // Get user email (assuming it's stored in user document or use auth)
    let userEmail;
    try {
      const userDoc = await db.collection('users').doc(userId).get();
      if (userDoc.exists) {
        const userData = userDoc.data();
        userEmail = userData.email;
      }
      
      // If no email in Firestore, try to get from Auth
      if (!userEmail) {
        const userRecord = await admin.auth().getUser(userId);
        userEmail = userRecord.email;
      }
    } catch (authError) {
      console.error(`Could not get email for user ${userId}:`, authError);
      return;
    }
    
    if (!userEmail) {
      console.log(`No email found for user ${userId}, skipping report`);
      return;
    }
    
    // Send email via EmailJS REST API
    await sendEmailReport(userEmail, monthKey, reportContent);
    
    // Archive the data (move to archives collection)
    await archiveMonthlyData(userId, monthKey, transactions);
    
    console.log(`Report sent successfully to ${userEmail}`);
    
  } catch (error) {
    console.error(`Error generating report for user ${userId}:`, error);
    throw error;
  }
}

function generateReportContent(monthKey, totalAmount, categoryTotals, transactions) {
  const monthName = new Date(monthKey + '-01').toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long' 
  });
  
  let content = `Our Shared Wallet - Monthly Report\n`;
  content += `${monthName}\n\n`;
  content += `💰 Total Spent: ₹${totalAmount.toFixed(2)}\n`;
  content += `📊 Number of Transactions: ${transactions.length}\n\n`;
  
  if (Object.keys(categoryTotals).length > 0) {
    content += `📈 Category Breakdown:\n`;
    const sortedCategories = Object.entries(categoryTotals)
      .sort(([,a], [,b]) => b - a);
    
    sortedCategories.forEach(([category, amount]) => {
      const percentage = ((amount / totalAmount) * 100).toFixed(1);
      content += `  ${getCategoryEmoji(category)} ${category}: ₹${amount.toFixed(2)} (${percentage}%)\n`;
    });
    content += `\n`;
  }
  
  if (transactions.length > 0) {
    content += `📝 Recent Transactions (Last 10):\n`;
    transactions.slice(0, 10).forEach(transaction => {
      content += `  ${transaction.date} - ${getCategoryEmoji(transaction.category)} ${transaction.category}: ₹${transaction.amount}`;
      if (transaction.note) {
        content += ` (${transaction.note})`;
      }
      content += `\n`;
    });
  }
  
  content += `\n💡 This report was automatically generated by Our Shared Wallet.\n`;
  content += `Data for ${monthName} has been archived.\n`;
  
  return content;
}

function getCategoryEmoji(category) {
  const emojis = {
    'Food': '🍽️',
    'Transport': '🚗',
    'Shopping': '🛍️',
    'Entertainment': '🎬',
    'Bills': '💡',
    'Healthcare': '🏥',
    'Other': '📦'
  };
  return emojis[category] || '📦';
}

async function sendEmailReport(userEmail, monthKey, reportContent) {
  const monthName = new Date(monthKey + '-01').toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long' 
  });
  
  const emailData = {
    service_id: EMAILJS_SERVICE_ID,
    template_id: EMAILJS_TEMPLATE_ID,
    user_id: EMAILJS_USER_ID,
    template_params: {
      to_email: userEmail,
      subject: `Our Shared Wallet - Monthly Report (${monthName})`,
      message: reportContent,
      from_name: 'Our Shared Wallet',
      reply_to: 'noreply@oursharedwallet.com'
    }
  };
  
  const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(emailData)
  });
  
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`EmailJS API error: ${response.status} - ${errorText}`);
  }
  
  console.log(`Email sent successfully to ${userEmail}`);
}

async function archiveMonthlyData(userId, monthKey, transactions) {
  try {
    const batch = db.batch();
    
    // Create archive document
    const archiveRef = db.collection('users').doc(userId).collection('archives').doc(monthKey);
    batch.set(archiveRef, {
      monthKey,
      totalTransactions: transactions.length,
      totalAmount: transactions.reduce((sum, t) => sum + t.amount, 0),
      archivedAt: admin.firestore.FieldValue.serverTimestamp(),
      transactions: transactions
    });
    
    // Delete original spending documents
    const spendingsRef = db.collection('users').doc(userId).collection('spendings');
    const snapshot = await spendingsRef.where('monthKey', '==', monthKey).get();
    
    snapshot.forEach(doc => {
      batch.delete(doc.ref);
    });
    
    await batch.commit();
    console.log(`Archived ${transactions.length} transactions for user ${userId}, month ${monthKey}`);
    
  } catch (error) {
    console.error(`Error archiving data for user ${userId}:`, error);
    // Don't throw here - we still want to send the report even if archiving fails
  }
}

// Run the monthly report generation
generateMonthlyReports()
  .then(() => {
    console.log('Monthly report process completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Monthly report process failed:', error);
    process.exit(1);
  });
