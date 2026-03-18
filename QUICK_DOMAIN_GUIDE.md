# Quick Start: Connect ibwheadlight.com

## 🎯 Goal
Connect your custom domain `ibwheadlight.com` to your Firebase Hosting site.

## 📋 Prerequisites Checklist
- [ ] You own the domain `ibwheadlight.com`
- [ ] You have access to your domain registrar account (GoDaddy, Namecheap, etc.)
- [ ] Firebase site is deployed: https://ibwheadlight-ee5a7.web.app ✅

## 🚀 Steps (15-20 minutes + DNS wait time)

### Step 1: Open Firebase Console (2 min)
```
👉 Click: https://console.firebase.google.com/project/ibwheadlight-ee5a7/hosting/sites
```
1. Click your site: **ibwheadlight-ee5a7**
2. Click **"Add custom domain"**
3. Enter: **ibwheadlight.com**
4. Click **"Continue"**

### Step 2: Verify Domain Ownership (10-30 min)
Firebase will show you a TXT record like:
```
Name: @
Value: firebase=ibwheadlight-ee5a7
```

**Action:** Add this TXT record to your domain's DNS settings
- Log into your domain registrar (GoDaddy, Namecheap, etc.)
- Find "DNS Management" or "DNS Settings"
- Add new **TXT record** with the values shown
- Save changes
- Return to Firebase Console and click **"Verify"**

⏰ **Wait time:** 5-30 minutes for DNS to propagate

### Step 3: Point Domain to Firebase (5 min)
After verification, Firebase will show you these records:

**For ibwheadlight.com (root domain):**
```
Type: A
Name: @
Value: 151.101.1.195

Type: A
Name: @
Value: 151.101.65.195
```

**For www.ibwheadlight.com:**
```
Type: CNAME
Name: www
Value: ibwheadlight-ee5a7.web.app
```

**Action:** Add these records in your domain's DNS settings
- Same place where you added the TXT record
- Add both A records
- Add the CNAME record for www
- Save changes

⏰ **Wait time:** 1-48 hours for DNS propagation (usually < 2 hours)

### Step 4: Wait for SSL Certificate (2-24 hours)
Firebase automatically provisions a free SSL certificate.
- Check status in Firebase Console
- Green checkmark = Ready! 🎉

## 📊 Check Your Progress

Run this command to check DNS status:
```bash
./check-domain.sh
```

Or manually:
```bash
dig ibwheadlight.com
dig www.ibwheadlight.com
```

## 🎉 Success Indicators

You'll know it's working when:
1. ✅ Firebase Console shows "Connected" with green checkmark
2. ✅ https://ibwheadlight.com loads your site
3. ✅ https://www.ibwheadlight.com loads your site
4. ✅ Both show 🔒 padlock (SSL certificate)

## 🆘 Troubleshooting

**Issue:** Verification fails
- **Fix:** Wait 30 minutes, click "Verify" again

**Issue:** DNS not resolving
- **Fix:** Check DNS records in registrar, wait up to 48 hours

**Issue:** "Not Secure" warning
- **Fix:** Normal! SSL certificate is being provisioned (wait 2-24 hours)

## 📞 Where to Get Help

1. **Firebase Console** - Shows specific error messages
2. **Your domain registrar support** - For DNS issues
3. **Firebase Support** - [firebase.google.com/support](https://firebase.google.com/support)

## 🔗 Quick Links

- [Firebase Hosting Console](https://console.firebase.google.com/project/ibwheadlight-ee5a7/hosting/sites/ibwheadlight-ee5a7)
- [Full Setup Guide](./CUSTOM_DOMAIN_SETUP.md)

---

**Current Status:**
- Firebase URL: https://ibwheadlight-ee5a7.web.app ✅ LIVE
- Custom Domain: ibwheadlight.com ⏳ Waiting for your setup
