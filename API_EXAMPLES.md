# QRIS API Examples

This directory contains example code for using the QRIS API endpoints.

## Quick Start

1. **Set up your API key:**
```bash
cp .env.example .env
# Edit .env and set your API_KEY
```

2. **Start the API server:**
```bash
npm run api
```

The server will run on `http://localhost:54100`

3. **Run the test examples:**
```bash
./test-api.sh
```

## Authentication

All endpoints (except `/health`) require an API key. Include it in your requests:
- Header: `X-API-Key: your-api-key-here`
- Or: `Authorization: Bearer your-api-key-here`

## Example: Extract QRIS from Image using JavaScript

```javascript
async function extractQrisFromImage(imageFile, apiKey) {
  const formData = new FormData();
  formData.append('image', imageFile);

  const response = await fetch('http://localhost:54100/api/qris/extract', {
    method: 'POST',
    headers: {
      'X-API-Key': apiKey
    },
    body: formData
  });

  const result = await response.json();
  
  if (result.success) {
    console.log('QRIS Text:', result.data.qrisText);
    console.log('Merchant:', result.data.merchantName);
  } else {
    console.error('Error:', result.message);
  }
  
  return result;
}
```

## Example: Generate Dynamic QRIS using JavaScript

```javascript
async function generateDynamicQris(staticQris, amount, feeType, feeValue, apiKey) {
  const response = await fetch('http://localhost:54100/api/qris/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': apiKey
    },
    body: JSON.stringify({
      staticQris,
      amount,
      feeType,
      feeValue
    })
  });

  const result = await response.json();
  
  if (result.success) {
    console.log('Dynamic QRIS:', result.data.dynamicQris);
    console.log('Merchant:', result.data.merchantName);
    console.log('Amount:', result.data.amount);
  } else {
    console.error('Error:', result.message);
  }
  
  return result;
}

// Usage
const API_KEY = 'your-api-key-here';
await generateDynamicQris(
  '00020101021126670016COM.NOBUBANK0118ID12345...',
  50000,
  'Persentase',
  2.5,
  API_KEY
);
```

## Example: Complete Workflow

```javascript
const API_KEY = 'your-api-key-here';

// 1. Extract QRIS from uploaded image
const imageInput = document.getElementById('qris-image');
const extractResult = await extractQrisFromImage(imageInput.files[0], API_KEY);

if (extractResult.success) {
  const staticQris = extractResult.data.qrisText;
  
  // 2. Generate dynamic QRIS with amount
  const dynamicResult = await generateDynamicQris(
    staticQris,
    100000, // Rp 100,000
    'Persentase',
    1.5, // 1.5% fee
    API_KEY
  );
  
  if (dynamicResult.success) {
    // 3. Display or use the dynamic QRIS
    console.log('Ready to scan:', dynamicResult.data.dynamicQris);
  }
}
```

## Example: Using Python

```python
import requests
import os

API_KEY = os.getenv('API_KEY', 'your-api-key-here')
BASE_URL = 'http://localhost:54100'

# Extract QRIS from image
def extract_qris(image_path):
    headers = {'X-API-Key': API_KEY}
    with open(image_path, 'rb') as f:
        files = {'image': f}
        response = requests.post(
            f'{BASE_URL}/api/qris/extract',
            headers=headers,
            files=files
        )
        return response.json()

# Generate dynamic QRIS
def generate_dynamic_qris(static_qris, amount=None, fee_type=None, fee_value=None):
    headers = {
        'Content-Type': 'application/json',
        'X-API-Key': API_KEY
    }
    data = {'staticQris': static_qris}
    if amount:
        data['amount'] = amount
    if fee_type:
        data['feeType'] = fee_type
    if fee_value:
        data['feeValue'] = fee_value
    
    response = requests.post(
        f'{BASE_URL}/api/qris/generate',
        headers=headers,
        json=data
    )
    return response.json()

# Usage
result = extract_qris('./qris-image.jpg')
if result['success']:
    static_qris = result['data']['qrisText']
    
    dynamic_result = generate_dynamic_qris(
        static_qris,
        amount=50000,
        fee_type='Persentase',
        fee_value=2.5
    )
    print(dynamic_result)
```

## Example: Using cURL

```bash
# Set your API key
API_KEY="your-api-key-here"

# Extract QRIS from image
curl -X POST http://localhost:54100/api/qris/extract \
  -H "X-API-Key: $API_KEY" \
  -F "image=@./qris-static.jpg"

# Generate dynamic QRIS
curl -X POST http://localhost:54100/api/qris/generate \
  -H "Content-Type: application/json" \
  -H "X-API-Key: $API_KEY" \
  -d '{
    "staticQris": "00020101021126670016...",
    "amount": 50000,
    "feeType": "Persentase",
    "feeValue": 2.5
  }'

# Or using Authorization header
curl -X POST http://localhost:54100/api/qris/generate \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_KEY" \
  -d '{
    "staticQris": "00020101021126670016...",
    "amount": 50000
  }'
```

## Response Format

All endpoints return JSON responses with this structure:

**Success:**
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    // Response data here
  }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Error description"
}
```

## See Also

- [API_DOCUMENTATION.md](../API_DOCUMENTATION.md) - Complete API reference
- [test-api.sh](../test-api.sh) - Shell script with test examples
