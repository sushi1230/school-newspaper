# Domain Setup - Connect ibwheadlight.com to Firebase

This guide shows how to connect your domain `ibwheadlight.com` to Firebase Hosting.

## Overview

When you deploy to Firebase, it creates a temporary URL like:
- `school-newspaper-xxxxx.web.app`

To use your actual domain (`ibwheadlight.com`), you need to update DNS records.

---

## Step 1: Get Your Firebase Hosting URL

### In Firebase Console

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select `school-newspaper` project
3. Go to **Hosting** (left sidebar)
4. You should see a default URL like:
   ```
   school-newspaper-xxxxx.web.app
   ```

**Save this URL** - you'll need it for DNS setup.

---

## Step 2: Find Your Domain Registrar

Your domain `ibwheadlight.com` is registered somewhere. Common registrars:

| Registrar | Website | Control Panel |
|-----------|---------|---------------|
| **GoDaddy** | godaddy.com | godaddy.com/account |
| **Namecheap** | namecheap.com | namecheap.com/dashboard |
| **Google Domains** | domains.google.com | domains.google |
| **Bluehost** | bluehost.com | bluehost.com/web-hosting/login |
| **1&1 IONOS** | ionos.com | ionos.com/account |
| **Hover** | hover.com | hover.com/account |

**Need to find yours?**
```bash
# Check WHOIS info (who registered the domain)
whois ibwheadlight.com
```

---

## Step 3: Connect Domain in Firebase Console

### Method 1: Firebase-Guided Setup (EASIEST)

1. In Firebase Console → **Hosting** tab
2. Click **"Connect Domain"** button
3. Enter: `ibwheadlight.com`
4. Firebase will show you DNS records to add
5. Firebase will tell you the exact DNS records needed

**Firebase will show:**
```
Record Type: A
Name: @
Value: 1.2.3.4  (actual IP address)

Record Type: AAAA
Name: @
Value: 2600:1901:0:....  (IPv6 address)
```

**Copy these values exactly** - they're specific to your Firebase project.

---

## Step 4: Add DNS Records to Your Registrar

### GoDaddy Example

1. Go to [GoDaddy Account](https://godaddy.com/account)
2. Click **"Manage All Domains"**
3. Click your domain: **ibwheadlight.com**
4. Scroll to **DNS**
5. Click **"Manage DNS"**
6. You'll see existing records like:
   ```
   Type | Name | Value | TTL
   A    | @    | 76.x.x.x | 3600
   ```

7. **Replace the A record:**
   - Find the `A` record with name `@`
   - Click Edit
   - Replace the Value with Firebase's A record IP
   - Save

8. **Add the AAAA record:**
   - Click "Add"
   - Type: AAAA
   - Name: @
   - Value: [Firebase's AAAA value]
   - TTL: 3600
   - Add

9. **Remove old records** (optional):
   - If there's a CNAME pointing to WordPress, remove it
   - If there are MX records for email, keep them
   - If there are TXT records for verification, keep them

### Namecheap Example

1. Go to [Namecheap Dashboard](https://namecheap.com/dashboard)
2. Click your domain: **ibwheadlight.com**
3. Go to **"Advanced DNS"** tab
4. You'll see existing records

5. **Replace the A record:**
   - Find the `A` record with host `@`
   - Click Edit
   - Replace Value with Firebase's IP
   - Save

6. **Add AAAA record:**
   - Click "Add Record"
   - Type: AAAA
   - Host: @
   - Value: [Firebase's AAAA value]
   - TTL: 3600 (or default)
   - Add

### Google Domains Example

1. Go to [Google Domains](https://domains.google)
2. Select **ibwheadlight.com**
3. Go to **"DNS"** tab
4. Scroll to **"Custom records"** section

5. **Replace A record:**
   - Find existing A record
   - Edit or create:
     - Type: A
     - Name: @ (or leave blank)
     - Value: [Firebase's IP]
     - TTL: 3600
     - Save

6. **Add AAAA record:**
   - Click "Create record"
   - Type: AAAA
   - Name: @ (or leave blank)
   - Value: [Firebase's IPv6]
   - TTL: 3600
   - Save

---

## Step 5: Verify DNS Records

### Check if DNS Updated

```bash
# Check A record
nslookup ibwheadlight.com

# Should show Firebase's IP address
```

Or use online tools:
- [MXToolbox](https://mxtoolbox.com/dnstools/)
- [Whatsmydns](https://www.whatsmydns.net/)

**What to look for:**
```
A Record: 1.2.3.4 (Firebase IP)
AAAA Record: 2600:1901:0:.... (Firebase IPv6)
```

### Wait for Propagation

DNS changes take 24-48 hours to propagate globally, but often happens in minutes.

**Check status:**
- Firebase Console → Hosting → Domain status
- Should show ✅ **"Connected"** when ready

---

## Step 6: Verify Domain Works

### Test HTTPS

1. Visit: `https://ibwheadlight.com`
2. Should see your newspaper app
3. Browser should show 🔒 green lock

### Check SSL Certificate

Firebase automatically provides HTTPS certificate via Let's Encrypt.

If you see certificate errors:
1. Wait longer for DNS propagation (1-2 hours typically)
2. Clear browser cache: `Ctrl+Shift+Delete`
3. Try incognito window

---

## Subdomain Setup (Optional)

If you want to keep WordPress at main domain and put the app at a subdomain:

### Setup news.ibwheadlight.com

1. In Firebase Console → Hosting → **Connect Domain**
2. Enter: `news.ibwheadlight.com`
3. Firebase shows DNS records
4. In your registrar, add a CNAME record:
   ```
   Type:  CNAME
   Name:  news
   Value: school-newspaper-xxxxx.web.app
   TTL:   3600
   ```
5. Wait for DNS propagation
6. Visit `https://news.ibwheadlight.com`

### Redirect Main Domain

To send `ibwheadlight.com` → `news.ibwheadlight.com`:
1. Keep WordPress at `ibwheadlight.com`
2. Add redirect in WordPress settings
3. Or configure at hosting level

---

## Email Setup (If Needed)

### Preserve Email If You Have It

If you use email with your domain (info@ibwheadlight.com), you need to **keep MX records**:

1. **Find your MX records:**
   - Look in current DNS settings
   - Should have entries like:
     ```
     Type: MX
     Priority: 10
     Value: mail.ibwheadlight.com
     ```

2. **Don't delete them** when adding Firebase DNS records

3. **After adding Firebase A and AAAA records, your DNS should have:**
   ```
   Type | Name | Value
   A    | @    | [Firebase IP]
   AAAA | @    | [Firebase IPv6]
   MX   | @    | mail.ibwheadlight.com (KEEP THIS)
   ```

---

## Troubleshooting DNS

### Problem: Domain shows old site

**Cause:** DNS still pointing to old IP
**Solution:**
1. Wait longer (24-48 hours for full propagation)
2. Check DNS records are correct
3. Clear browser cache
4. Try in incognito window

### Problem: Certificate error (NET::ERR_CERT_COMMON_NAME_INVALID)

**Cause:** SSL certificate not issued yet
**Solution:**
1. Wait for Firebase to issue certificate (usually 30 min)
2. Check Firebase Console → Hosting for errors
3. Try again in 1 hour

### Problem: "ibwheadlight.com is not available"

**Cause:** Domain might not be pointing anywhere yet
**Solution:**
1. Verify DNS records in Firebase Console
2. Check your registrar added records correctly
3. Run `nslookup ibwheadlight.com` to verify

### Problem: Site works but says "Not secure"

**Cause:** Certificate not finalized
**Solution:**
1. Wait 1-2 hours
2. Check Firebase Console for certificate status
3. If still issues, remove and re-add domain

---

## DNS Records Explained

### What is an A Record?

An A record points your domain name to an IP address:
```
ibwheadlight.com → 1.2.3.4 (Firebase server)
```

### What is an AAAA Record?

Same as A record, but for IPv6 (newer internet protocol):
```
ibwheadlight.com → 2600:1901:0:.... (Firebase server IPv6)
```

### Why both A and AAAA?

- **A record:** For older devices using IPv4
- **AAAA record:** For newer devices using IPv6
- **Result:** Works for everyone

### What is a CNAME Record?

Points a subdomain to another domain:
```
news.ibwheadlight.com → school-newspaper-xxxxx.web.app
```

---

## Quick Checklist

- [ ] Get Firebase Hosting URL from Firebase Console
- [ ] Find your domain registrar (GoDaddy, Namecheap, etc)
- [ ] Login to registrar control panel
- [ ] Note old DNS records (in case you need to rollback)
- [ ] Add A record with Firebase IP
- [ ] Add AAAA record with Firebase IPv6
- [ ] Remove old records if needed
- [ ] Wait for DNS propagation (up to 48 hours)
- [ ] Test domain: https://ibwheadlight.com
- [ ] Check SSL certificate (green lock)
- [ ] Verify site works correctly

---

## Still Having Issues?

### Check These First

1. **Firebase Console:**
   - Hosting → Check domain status
   - Should show ✅ or hourglass (waiting for DNS)

2. **DNS Checker:**
   - Use [MXToolbox](https://mxtoolbox.com/dnstools/)
   - Enter: `ibwheadlight.com`
   - Look at A and AAAA records
   - Should match Firebase's values

3. **Browser:**
   - Clear cache: Ctrl+Shift+Delete
   - Try incognito window
   - Try different browser
   - Check console: F12 → Console for errors

4. **Command Line:**
   ```bash
   # Check DNS
   nslookup ibwheadlight.com

   # See all DNS records
   dig ibwheadlight.com

   # Check AAAA record
   dig ibwheadlight.com AAAA
   ```

---

## Next Steps

1. ✅ Get Firebase DNS records from Firebase Console
2. ⏭️ Login to your domain registrar
3. ⏭️ Add/update DNS records
4. ⏭️ Wait for DNS propagation
5. ⏭️ Test at https://ibwheadlight.com
6. ⏭️ Check Firebase Console for status

---

**Your domain will soon point to your new newspaper app!** 🚀
