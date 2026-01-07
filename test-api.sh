#!/bin/bash

# QRIS API Test Examples
# Make sure the API server is running: npm run api
# Make sure you have set API_KEY in .env file

API_URL="http://localhost:54100"

# Load API key from .env file
if [ -f .env ]; then
  export $(cat .env | grep -v '^#' | xargs)
fi

if [ -z "$API_KEY" ]; then
  echo "Error: API_KEY not found in .env file"
  echo "Please create .env file with API_KEY=your-key-here"
  exit 1
fi

echo "======================================"
echo "QRIS API Test Examples"
echo "Using API Key: ${API_KEY:0:10}..."
echo "======================================"
echo ""

# Test 1: Health Check
echo "1. Testing Health Check Endpoint (No Auth Required)..."
echo "GET $API_URL/api/qris/health"
curl -s "$API_URL/api/qris/health" | jq
echo ""
echo ""

# Test 2: Generate Dynamic QRIS (with auth)
echo "2. Testing Generate Dynamic QRIS Endpoint (With Auth)..."
echo "POST $API_URL/api/qris/generate"
echo ""

# Example static QRIS (you'll need to replace this with a real one)
STATIC_QRIS="00020101021126670016COM.NOBUBANK0118ID123456789012345678520454995303360540250005802ID5914TOKO ABC STORE6007JAKARTA610512345630445CF"

curl -s -X POST "$API_URL/api/qris/generate" \
  -H "Content-Type: application/json" \
  -H "X-API-Key: $API_KEY" \
  -d "{
    \"staticQris\": \"$STATIC_QRIS\",
    \"amount\": 50000,
    \"feeType\": \"Persentase\",
    \"feeValue\": 2.5
  }" | jq

echo ""
echo ""

# Test 3: Test without API key (should fail)
echo "3. Testing Generate without API Key (Should Fail)..."
curl -s -X POST "$API_URL/api/qris/generate" \
  -H "Content-Type: application/json" \
  -d "{
    \"staticQris\": \"$STATIC_QRIS\",
    \"amount\": 50000
  }" | jq

echo ""
echo ""

# Test 4: Extract QRIS from Image (requires an image file)
echo "4. Testing Extract QRIS from Image Endpoint (With Auth)..."
echo "POST $API_URL/api/qris/extract"
echo ""
echo "NOTE: This requires a QRIS image file. Example:"
echo "  curl -X POST $API_URL/api/qris/extract -H \"X-API-Key: \$API_KEY\" -F \"image=@/path/to/qris-image.jpg\""
echo ""

# Uncomment below if you have a test image
# IMAGE_PATH="./test-qris-image.jpg"
# if [ -f "$IMAGE_PATH" ]; then
#   curl -s -X POST "$API_URL/api/qris/extract" \
#     -H "X-API-Key: $API_KEY" \
#     -F "image=@$IMAGE_PATH" | jq
# else
#   echo "  Image file not found: $IMAGE_PATH"
# fi

echo ""
echo "======================================"
echo "Tests completed!"
echo "======================================"
