# Message for SNO Support

Copy and paste this message when contacting SNO Support:

---

**Subject:** DNS Records Request for ibwheadlight.com - Firebase Hosting Setup

**Message:**

Hello SNO Support Team,

We need to add custom DNS records for our domain **ibwheadlight.com** to connect it to our Firebase Hosting site.

Could you please add the following DNS records to our domain?

**1. TXT Record (for domain verification):**
- Type: TXT
- Name: @ (or root/apex)
- Value: firebase=ibwheadlight-ee5a7

**2. First A Record:**
- Type: A
- Name: @ (or root/apex)
- Value: 151.101.1.195

**3. Second A Record:**
- Type: A
- Name: @ (or root/apex)
- Value: 151.101.65.195

**4. CNAME Record (for www subdomain):**
- Type: CNAME
- Name: www
- Value: ibwheadlight-ee5a7.web.app

**Purpose:** These records will point our domain to Firebase Hosting while maintaining our SNO Sites services.

**Note:** If possible, please set the proxy/CDN to "DNS only" mode (not proxied) for these records to ensure Firebase SSL certificates work properly.

Thank you for your assistance!

Best regards,
Witnee Fagan
The Headlight - ibwheadlight.com

---

## How to Contact SNO Support:

### Option A: Live Chat (Fastest - Recommended)
1. Go to: **Chat @ snosites.com** or click "Chat @ snosites.com" in your dashboard
2. Paste the message above
3. Wait for response (usually quick during business hours)

### Option B: Phone
1. Call: **855-543-9766**
2. Explain you need DNS records added
3. Have the records list ready (from above)

### Option C: Support Ticket
1. Click "Create a Support Ticket" in your dashboard
2. Paste the message above
3. Submit and wait for email response

---

## After SNO Support Adds the Records:

1. Wait 15-30 minutes for DNS propagation
2. Run: `./check-domain.sh` to verify DNS is working
3. Go to Firebase Console and verify the domain
4. Your site will be live at ibwheadlight.com!

---

**Estimated Timeline:**
- SNO Support response: Minutes to 1 hour (depending on method)
- DNS propagation: 15-30 minutes after they add records
- SSL certificate: 2-24 hours (automatic from Firebase)
