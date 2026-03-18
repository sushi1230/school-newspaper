# Custom Domain Setup for ibwheadlight.com

Follow these steps to connect your custom domain `ibwheadlight.com` to Firebase Hosting.

## Step 1: Add Custom Domain in Firebase Console

1. Go to [Firebase Console - Hosting](https://console.firebase.google.com/project/ibwheadlight-ee5a7/hosting/sites)
2. Click on your site: **ibwheadlight-ee5a7**
3. Click the "Add custom domain" button
4. Enter your domain: **ibwheadlight.com**
5. Click "Continue"

## Step 2: Domain Verification

Firebase will provide you with a TXT record to verify domain ownership.

**You'll see something like:**
```
TXT record:
Name: @
Value: firebase=ibwheadlight-ee5a7
```

### Where to add this record:

You need to add this TXT record in your domain registrar's DNS settings. Common registrars:

- **GoDaddy**: Domains → DNS → Add TXT Record
- **Namecheap**: Domain List → Manage → Advanced DNS → Add New Record
- **Google Domains**: My domains → DNS → Custom records → Add
- **Cloudflare**: DNS → Add record → Type: TXT

**Important:** Keep the Firebase Console tab open while you configure DNS!

## Step 3: Configure DNS Records

After verification, Firebase will provide you with DNS records to point your domain to Firebase:

### For Root Domain (ibwheadlight.com):

Add these **A records**:
```
Type: A
Name: @
Value: 151.101.1.195
Value: 151.101.65.195
```

### For www subdomain (www.ibwheadlight.com):

Add this **CNAME record**:
```
Type: CNAME
Name: www
Value: ibwheadlight-ee5a7.web.app
```

## Step 4: Wait for Propagation

- **Verification TXT record**: Usually takes 5-30 minutes
- **DNS A/CNAME records**: Can take 24-48 hours
- **SSL certificate**: Auto-provisioned by Firebase (takes a few hours after DNS propagation)

## Step 5: Check Status

In the Firebase Console, you'll see status indicators:
- ⏳ Pending verification
- ⏳ Pending certificate
- ✅ Connected (with SSL certificate)

## Common Issues & Solutions

### Verification Fails
- Wait 30 minutes for DNS propagation
- Double-check TXT record value (no typos)
- Remove any existing TXT records for the same hostname
- Click "Refresh" in Firebase Console

### DNS Not Resolving
- Use `dig ibwheadlight.com` to check DNS
- Clear your browser cache
- Try incognito/private browsing
- DNS can take up to 48 hours

### SSL Certificate Pending
- This is normal - can take 2-24 hours
- Site will work with "Not Secure" warning initially
- Certificate auto-renews every 90 days

## Quick Commands to Test

After setup, test your domain:

```bash
# Check DNS A records
dig ibwheadlight.com

# Check DNS CNAME for www
dig www.ibwheadlight.com

# Check TXT record (verification)
dig TXT ibwheadlight.com
```

## Current Status

- ✅ Firebase project: ibwheadlight-ee5a7
- ✅ Default URL: https://ibwheadlight-ee5a7.web.app
- ⏳ Custom domain: ibwheadlight.com (pending setup)

## Need Help?

If you get stuck:
1. Check Firebase Console for specific error messages
2. Verify DNS records with your registrar
3. Contact your domain registrar's support if DNS issues persist

## Firebase Console Links

- [Hosting Dashboard](https://console.firebase.google.com/project/ibwheadlight-ee5a7/hosting/sites)
- [Custom Domain Settings](https://console.firebase.google.com/project/ibwheadlight-ee5a7/hosting/sites/ibwheadlight-ee5a7)
