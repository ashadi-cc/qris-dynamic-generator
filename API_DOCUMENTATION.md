# QRIS API Documentation

API server for extracting QRIS text from images and generating dynamic QRIS codes.

## Base URL
```
http://localhost:54100
```

## Authentication

All API endpoints (except `/health` and root `/`) require an API key for authentication.

### Setup API Key

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Edit `.env` and set your API key:
```
API_KEY=your-secure-api-key-here
PORT=54100
```

### Using API Key

Include the API key in your requests using one of these headers:
- `X-API-Key: your-api-key-here`
- `Authorization: Bearer your-api-key-here`

## Running the API

```bash
npm run api
```

The server will start on the port specified in `.env` (default: 54100).

## Endpoints

### 1. Health Check
Check if the API is running. **No authentication required.**

**Endpoint:** `GET /api/qris/health`

**Response:**
```json
{
  "success": true,
  "message": "QRIS API is running",
  "timestamp": "2026-01-07T10:30:00.000Z"
}
```

---

### 2. Extract QRIS from Image
Extract QRIS text from an uploaded image. The endpoint validates the QRIS format and CRC checksum.

**Endpoint:** `POST /api/qris/extract`

**Authentication:** Required

**Content-Type:** `multipart/form-data`

**Headers:**
- `X-API-Key: your-api-key-here` (or use `Authorization: Bearer your-api-key-here`)

**Parameters:**
- `image` (file, required): Image file containing QRIS code (PNG, JPEG, GIF)

**Example using cURL:**
```bash
curl -X POST http://localhost:54100/api/qris/extract \
  -H "X-API-Key: your-api-key-here" \
  -F "image=@/path/to/qris-image.jpg"
```

**Example using JavaScript/Fetch:**
```javascript
const formData = new FormData();
formData.append('image', fileInput.files[0]);

fetch('http://localhost:54100/api/qris/extract', {
  method: 'POST',
  headers: {
    'X-API-Key': 'your-api-key-here'
  },
  body: formData
})
  .then(response => response.json())
  .then(data => console.log(data));
```

**Success Response:**
```json
{
  "success": true,
  "message": "QRIS successfully extracted",
  "data": {
    "qrisText": "00020101021126670016...",
    "merchantName": "TOKO ABC"
  }
}
```

**Error Response (No QR code found):**
```json
{
  "success": false,
  "message": "Could not find a QR code in the image"
}
```

**Error Response (Invalid QRIS):**
```json
{
  "success": false,
  "message": "Invalid QRIS: CRC checksum mismatch"
}
```

**Error Response (Unauthorized):**
```json
{
  "success": false,
  "message": "API key is required. Please provide it in X-API-Key or Authorization header."
}
```

**Error Response (Forbidden):**
```json
{
  "success": false,
  "message": "Invalid API key"
}
```

---

### 3. Generate Dynamic QRIS
Generate a dynamic QRIS from static QRIS text with optional amount and fee parameters.

**Endpoint:** `POST /api/qris/generate`

**Authentication:** Required

**Content-Type:** `application/json`

**Headers:**
- `X-API-Key: your-api-key-here` (or use `Authorization: Bearer your-api-key-here`)

**Parameters:**
- `staticQris` (string, required): Static QRIS text string
- `amount` (number, optional): Payment amount
- `feeType` (string, optional): Fee type - either `"Persentase"` or `"Rupiah"`
- `feeValue` (number, optional): Fee value

**Example using cURL:**
```bash
curl -X POST http://localhost:54100/api/qris/generate \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-api-key-here" \
  -d '{
    "staticQris": "00020101021126670016...",
    "amount": 50000,
    "feeType": "Persentase",
    "feeValue": 2.5
  }'
```

**Example using JavaScript/Fetch:**
```javascript
fetch('http://localhost:54100/api/qris/generate', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-API-Key': 'your-api-key-here'
  },
  body: JSON.stringify({
    staticQris: '00020101021126670016...',
    amount: 50000,
    feeType: 'Persentase',
    feeValue: 2.5
  })
})
  .then(response => response.json())
  .then(data => console.log(data));
```

**Success Response:**
```json
{
  "success": true,
  "message": "Dynamic QRIS generated successfully",
  "data": {
    "dynamicQris": "00020101021226670016...",
    "merchantName": "TOKO ABC",
    "amount": 50000,
    "feeType": "Persentase",
    "feeValue": 2.5
  }
}
```

**Error Response (Missing staticQris):**
```json
{
  "success": false,
  "message": "staticQris field is required"
}
```

**Error Response (Invalid QRIS):**
```json
{
  "success": false,
  "message": "Invalid QRIS: CRC checksum mismatch"
}
```

**Error Response (Invalid feeType):**
```json
{
  "success": false,
  "message": "feeType must be either \"Persentase\" or \"Rupiah\""
}
```

---

## Complete Usage Example

### Workflow: Extract and Generate

1. **Extract QRIS from image:**
```bash
curl -X POST http://localhost:54100/api/qris/extract \
  -H "X-API-Key: your-api-key-here" \
  -F "image=@qris-static.jpg"
```

Response:
```json
{
  "success": true,
  "data": {
    "qrisText": "00020101021126670016...",
    "merchantName": "TOKO ABC"
  }
}
```

2. **Generate dynamic QRIS with amount:**
```bash
curl -X POST http://localhost:54100/api/qris/generate \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-api-key-here" \
  -d '{
    "staticQris": "00020101021126670016...",
    "amount": 50000
  }'
```

Response:
```json
{
  "success": true,
  "data": {
    "dynamicQris": "00020101021226670016...",
    "merchantName": "TOKO ABC",
    "amount": 50000
  }
}
```

---

## Error Handling

All endpoints follow a consistent error response format:

```json
{
  "success": false,
  "message": "Error description"
}
```

### HTTP Status Codes
- `200` - Success
- `400` - Bad Request (validation errors, missing parameters)
- `401` - Unauthorized (missing API key)
- `403` - Forbidden (invalid API key)
- `404` - Not Found (invalid endpoint)
- `500` - Internal Server Error

---

## File Structure

```
api/
├── server.ts                       # Main server entry point
├── middleware/
│   └── auth.middleware.ts         # API key authentication
├── routes/
│   └── qris.routes.ts             # API route handlers
├── services/
│   └── qris-extractor.service.ts  # Image extraction service
└── utils/
    └── qris.utils.ts              # QRIS utility functions
```

---

## Security Notes

- Keep your `.env` file secure and never commit it to version control
- The `.env` file is already listed in `.gitignore`
- Use a strong, random API key in production
- Consider rotating API keys periodically
- For production use, consider implementing rate limiting and more advanced authentication

---

## Notes

- Maximum image file size: 10MB
- Supported image formats: PNG, JPEG, GIF
- QRIS validation includes format checking and CRC16 checksum verification
- The API includes CORS headers for development (allows all origins)
