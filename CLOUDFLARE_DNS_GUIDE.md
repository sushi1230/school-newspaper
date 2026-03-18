# Cloudflare DNS Setup for ibwheadlight.com

Your domain `ibwheadlight.com` is registered with **Cloudflare**, which makes DNS setup super easy!

## 🚀 Quick Setup (Cloudflare-Specific)

### Step 1: Log into Cloudflare
1. Go to: https://dash.cloudflare.com
2. Log in to your account
3. Click on your domain: **ibwheadlight.com**

### Step 2: Add Firebase Verification TXT Record

**First, go to Firebase Console to get your TXT record:**
1. Open: https://console.firebase.google.com/project/ibwheadlight-ee5a7/hosting/sites
2. Click "Add custom domain"
3. Enter: ibwheadlight.com
4. Firebase will show you a TXT record like: `firebase=ibwheadlight-ee5a7`

**Then, add it to Cloudflare:**
1. In Cloudflare, click **DNS** in the left menu
2. Click **"Add record"**
3. Fill in:
   - **Type:** TXT
   - **Name:** @
   - **Content:** (paste the value from Firebase, e.g., `firebase=ibwheadlight-ee5a7`)
   - **Proxy status:** DNS only (gray cloud) ⚠️ Important!
   - **TTL:** Auto
4. Click **"Save"**
5. Return to Firebase Console and click **"Verify"**

### Step 3: Add A Records (After Verification)

After Firebase verifies your domain, add these A records:

**First A record:**
1. Click **"Add record"**
2. Fill in:
   - **Type:** A
   - **Name:** @
   - **IPv4 address:** 151.101.1.195
   - **Proxy status:** DNS only (gray cloud) ⚠️ Important!
   - **TTL:** Auto
3. Click **"Save"**

**Second A record:**
1. Click **"Add record"** again
2. Fill in:
   - **Type:** A
   - **Name:** @
   - **IPv4 address:** 151.101.65.195
   - **Proxy status:** DNS only (gray cloud) ⚠️ Important!
   - **TTL:** Auto
3. Click **"Save"**

### Step 4: Add CNAME for www

1. Click **"Add record"**
2. Fill in:
   - **Type:** CNAME
   - **Name:** www
   - **Target:** ibwheadlight-ee5a7.web.app
   - **Proxy status:** DNS only (gray cloud) ⚠️ Important!
   - **TTL:** Auto
3. Click **"Save"**

## ⚠️ CRITICAL: Proxy Status

**IMPORTANT:** For all records, make sure the cloud icon is **GRAY** (DNS only), not orange (Proxied).

- ☁️ **Gray cloud** = DNS only ✅ Correct
- 🟧 **Orange cloud** = Proxied through Cloudflare ❌ Wrong for Firebase Hosting

To change:
- Click the orange cloud icon to toggle it to gray
- Firebase SSL certificates won't work with Cloudflare proxy enabled

## 🎯 Visual Checklist

Your Cloudflare DNS should look like this:

```
Type    Name    Content                         Proxy Status
────────────────────────────────────────────────────────────
TXT     @       firebase=ibwheadlight-ee5a7     DNS only ☁️
A       @       151.101.1.195                   DNS only ☁️
A       @       151.101.65.195                  DNS only ☁️
CNAME   www     ibwheadlight-ee5a7.web.app      DNS only ☁️
```

## ⏱️ Timeline

- **TXT record verification:** 5-15 minutes (Cloudflare is fast!)
- **A/CNAME propagation:** 5-30 minutes (Cloudflare is fast!)
- **SSL certificate:** 2-24 hours (Firebase automatically provisions)

## 🧪 Test Your Setup

After adding all records, run:
```bash
./check-domain.sh
```

This will show you if DNS is configured correctly.

## 🆘 Cloudflare-Specific Issues

### Issue: SSL/TLS Certificate Error
**Cause:** Cloudflare proxy is enabled (orange cloud)
**Fix:** Click the orange cloud to turn it gray (DNS only)

### Issue: DNS Not Resolving
**Cause:** Cloudflare cache or proxy
**Fix:**
1. Turn off proxy (use gray cloud)
2. Purge Cloudflare cache: Cache → Configuration → Purge Everything

### Issue: Mixed Content Warnings
**Cause:** Cloudflare SSL settings conflict
**Fix:** In Cloudflare: SSL/TLS → Overview → Set to "Full" (not "Flexible")

## 🎉 After Setup Is Complete

Once working, you can optionally:
1. Enable Cloudflare proxy (orange cloud) for DDoS protection
2. Configure Cloudflare Page Rules for optimization
3. Set up Cloudflare Analytics

But for initial setup, keep it DNS only!

## 🔗 Quick Links

- [Cloudflare Dashboard](https://dash.cloudflare.com)
- [Firebase Hosting Console](https://console.firebase.google.com/project/ibwheadlight-ee5a7/hosting/sites)
- [Cloudflare DNS Docs](https://developers.cloudflare.com/dns/)

---

**Your Registrar:** Cloudflare ✅
**Firebase Project:** ibwheadlight-ee5a7 ✅
**Ready to configure!** 🚀
