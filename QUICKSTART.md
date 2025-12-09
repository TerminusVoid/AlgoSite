# 🚀 Quick Start Guide

## Running the Application

### Option 1: Development Mode (Recommended for Testing)

```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

**Note:** You may see some file watching warnings (`EMFILE: too many open files`). These are harmless macOS file system warnings and don't affect functionality.

### Option 2: Production Build

```bash
npm run build
npm start
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🎯 Quick Demo Walkthrough

### Step 1: Create Your First Account
1. Click the **"+ New Account"** button in the header
2. Fill in:
   - Name: `John Doe`
   - Email: `john@example.com`
   - Initial Balance: `1000` (optional)
3. Click **"Create Account"**

### Step 2: Create a Second Account
1. Repeat the process with:
   - Name: `Jane Smith`
   - Email: `jane@example.com`
   - Initial Balance: `500`

### Step 3: Make a Deposit
1. Click **"View Accounts"** button
2. Select **John Doe** from the account list
3. Click the **"Deposit"** tab
4. Enter amount: `250`
5. Click **"Deposit"** button
6. Watch the balance update instantly!

### Step 4: Make a Withdrawal
1. With John's account still selected
2. Click the **"Withdraw"** tab
3. Enter amount: `100`
4. Click **"Withdraw"** button
5. Balance updates automatically

### Step 5: Transfer Money
1. With John's account selected
2. Click the **"Transfer"** tab
3. Enter amount: `300`
4. Copy Jane's **Account ID** (shown at bottom of her card)
5. Paste it in **"Destination Account ID"**
6. Click **"Transfer"** button
7. Both accounts update instantly!

### Step 6: View Transaction History
- Scroll down to see all transactions
- Notice they're sorted by most recent first
- See color coding: green for deposits/incoming, red for withdrawals/outgoing
- Check the "Balance after" for each transaction

### Step 7: Search Accounts
- Use the search bar to find accounts by:
  - Name (try typing "John")
  - Email (try typing "@example")
  - Account ID

### Step 8: Test Persistence
1. Refresh the browser (F5 or Cmd+R)
2. All your accounts and transactions persist!
3. This uses localStorage for data persistence

---

## 📱 Testing Mobile Responsiveness

### Using Browser DevTools
1. Open Chrome DevTools (F12 or Cmd+Option+I)
2. Click the device toolbar icon (Cmd+Shift+M)
3. Select different device sizes:
   - iPhone SE (375px)
   - iPhone 12 Pro (390px)
   - iPad (768px)
   - iPad Pro (1024px)

### What to Check
- ✅ All text is readable
- ✅ Buttons are easy to tap
- ✅ Forms work smoothly
- ✅ Cards stack vertically on mobile
- ✅ Navigation is accessible
- ✅ No horizontal scrolling

---

## 🧪 Testing Edge Cases

### Test Validation
1. Try creating account with invalid email → should show error
2. Try withdrawing more than balance → should show "Insufficient funds"
3. Try negative amounts → should show error
4. Try transferring to invalid account ID → should show error
5. Try creating duplicate email → should show "Email already exists"

### Test Large Numbers
1. Create account with initial balance: `999999.99`
2. Make large deposits and withdrawals
3. Verify calculations are accurate (no floating point errors!)

### Test Performance
1. Create 10-20 accounts
2. Make 50+ transactions
3. Test search speed
4. Check if UI remains responsive

---

## 🎨 UI Features to Notice

### Dark Theme
- Modern dark color scheme
- High contrast for readability
- Smooth transitions and animations

### Visual Feedback
- **Green** badges for deposits and incoming transfers
- **Red** badges for withdrawals and outgoing transfers
- **Blue** for primary actions
- Hover effects on all interactive elements

### Statistics Dashboard
- Total accounts count
- Combined balance across all accounts
- Total number of transactions
- Cache size (shows caching is working!)

### Animations
- Smooth slide-in animations for new elements
- Hover effects on cards
- Color transitions on buttons
- Pulse effect on loading states

---

## 🔧 Troubleshooting

### "EMFILE: too many open files" Warnings
**This is normal on macOS** and doesn't affect functionality. The app works fine with these warnings.

To fix permanently (optional):
```bash
# Increase file limit (temporary - current session only)
ulimit -n 65536

# Then restart the dev server
npm run dev
```

### Port 3000 Already in Use
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use a different port
PORT=3001 npm run dev
```

### Changes Not Reflecting
1. Hard refresh: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)
2. Clear localStorage: Open DevTools → Application → Local Storage → Clear
3. Restart dev server

### TypeScript Errors
```bash
# Delete node_modules and reinstall
rm -rf node_modules
npm install
```

---

## 📊 Verifying Algorithms Work

### Hash Map Performance (O(1))
1. Create 100+ accounts
2. Search by account ID
3. Should be instant regardless of account count

### BST Search (O(log n))
1. Create multiple accounts with different names
2. Search by name in search bar
3. Results appear quickly

### QuickSort (O(n log n))
1. Make many transactions on one account
2. Transaction history appears sorted by date
3. Most recent at top

### Cache Effectiveness
1. Select an account (cache miss)
2. Select another account
3. Select first account again (cache hit - faster!)
4. Watch "Cache Size" stat increase in dashboard

### LocalStorage Persistence
1. Make transactions
2. Close browser completely
3. Reopen → all data intact!

---

## 🎓 Understanding the Code

### Key Files
- **`lib/algorithms.ts`** - All algorithm implementations
- **`lib/banking-system.ts`** - Core business logic
- **`lib/types.ts`** - TypeScript interfaces
- **`app/page.tsx`** - Main UI component
- **`components/`** - Reusable UI components

### Algorithm Implementations
Each algorithm in `lib/algorithms.ts` has detailed comments explaining:
- How it works
- Time complexity
- Space complexity
- Step-by-step process

---

## 💡 Tips for Presentation/Demo

1. **Start with empty state** - Shows the nice empty UI
2. **Create accounts with realistic data** - More impressive
3. **Show the search feature** - Demonstrates O(1) and O(log n) lookups
4. **Do a transfer** - Shows atomic operations
5. **Refresh browser** - Demonstrates persistence
6. **Open on mobile** - Show responsive design
7. **Check statistics** - Show cache working
8. **Read transaction history** - Show sorting algorithm

---

## 🚀 Next Steps

After testing the basic functionality:

1. **Read the full README.md** for detailed algorithm explanations
2. **Explore the code** in `lib/algorithms.ts` to see implementations
3. **Customize the UI** - change colors in `tailwind.config.js`
4. **Add features** - see "Future Enhancements" in README
5. **Deploy** - try deploying to Vercel or Netlify

---

## ✅ Success Checklist

- [ ] Server starts without critical errors
- [ ] Can create accounts
- [ ] Can make deposits
- [ ] Can make withdrawals
- [ ] Can transfer money
- [ ] Can search accounts
- [ ] Transaction history shows correctly
- [ ] Data persists after refresh
- [ ] Responsive on mobile
- [ ] All validations work
- [ ] UI looks good on dark theme

---

**Your banking system is ready! Open http://localhost:3000 and start testing! 🎉**

