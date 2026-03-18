#!/bin/bash
# Quick domain check script for ibwheadlight.com

echo "================================"
echo "Domain DNS Check for ibwheadlight.com"
echo "================================"
echo ""

echo "1. Checking TXT record (verification):"
echo "   Expected: firebase=ibwheadlight-ee5a7"
dig +short TXT ibwheadlight.com
echo ""

echo "2. Checking A records (root domain):"
echo "   Expected: 151.101.1.195 or 151.101.65.195"
dig +short A ibwheadlight.com
echo ""

echo "3. Checking CNAME for www subdomain:"
echo "   Expected: ibwheadlight-ee5a7.web.app"
dig +short CNAME www.ibwheadlight.com
echo ""

echo "4. Checking if site is accessible:"
curl -sI https://ibwheadlight.com 2>&1 | head -1 || echo "Not accessible yet"
echo ""

echo "5. Checking www subdomain:"
curl -sI https://www.ibwheadlight.com 2>&1 | head -1 || echo "Not accessible yet"
echo ""

echo "================================"
echo "If records show correctly, wait for SSL provisioning"
echo "Firebase will automatically provision SSL certificates"
echo "================================"
