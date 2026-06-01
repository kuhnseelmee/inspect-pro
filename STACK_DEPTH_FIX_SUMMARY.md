# Stack Depth Limit Exceeded Fix

## Problem

Document upload fails with error:
```
Failed to upload: stack depth limit exceeded
```

## Fixes Applied

### 1. Explicit Field Mapping (DocumentUploadDialog.jsx)

**Changed from:**
```jsx
const docData = {
  ...formData,  // ❌ Spreads all formData which might include circular refs
  // ... other fields
};
```

**Changed to:**
```jsx
const docData = {
  title: String(formData.title),
  description: formData.description ? String(formData.description) : null,
  document_type: String(formData.document_type),
  related_entity_type: formData.related_entity_type === 'none' ? null : String(formData.related_entity_type),
  related_entity_id: formData.related_entity_type === 'none' ? null : String(formData.related_entity_id),
  issue_date: formData.issue_date || null,
  expiry_date: formData.expiry_date || null,
  access_level: String(formData.access_level),
  tags: Array.isArray(formData.tags) ? formData.tags.map(t => String(t)) : [],
  file_url: String(file_url),
  file_name: String(selectedFile.name),
  file_size: Number(selectedFile.size),
  file_type: String(selectedFile.type),
  uploaded_by: String(user.email || user.id || 'unknown'),
  uploaded_at: new Date().toISOString(),
  ai_enabled: Boolean(enableAIExtraction)
};
```

**Benefits:**
- ✓ Explicitly defines each field (no spread operator)
- ✓ Converts all values to primitive types (String, Number, Boolean)
- ✓ Ensures tags are string arrays (not objects)
- ✓ Handles empty/null values properly
- ✓ No circular references possible

### 2. Added Serialization Validation

```jsx
// Validate the data can be serialized (catches circular references early)
try {
  JSON.stringify(docData);
  console.log('Document data validated - ready to upload');
} catch (serializationError) {
  console.error('Document data serialization failed:', serializationError);
  throw new Error('Document data contains invalid structure: ' + serializationError.message);
}
```

### 3. Improved Error Handling

```jsx
catch (error) {
  console.error('Document upload error:', error);
  const errorMessage = error.message || String(error);
  if (errorMessage.includes('stack depth') || errorMessage.includes('circular')) {
    toast.error('Upload failed: Data structure error. Please try again or contact support.');
  } else {
    toast.error('Failed to upload: ' + errorMessage);
  }
}
```

### 4. Fixed ai_analysis Handling

**Before:**
```jsx
ai_analysis: enableAIExtraction ? {...} : undefined  // ❌ undefined can cause issues
```

**After:**
```jsx
// Only add ai_analysis if AI is enabled
if (enableAIExtraction) {
  docData.ai_analysis = {
    status: 'pending',
    started_at: new Date().toISOString()
  };
}
// Otherwise, don't include the field at all
```

## Testing

### Automated Tests

```bash
# Test date conversion (from previous fix)
node test-date-fix.js

# Test document data structure
node test-document-data.js
```

**Results:** ✓ All tests pass

### Manual Testing Steps

1. **Clear Browser Cache & Storage**
   ```
   Open DevTools → Application → Clear Storage → Clear site data
   ```

2. **Restart Frontend**
   ```bash
   # Kill any running dev server
   pkill -f "vite"

   # Start fresh
   npm run dev
   ```

3. **Test Document Upload**
   - Navigate to Documents page
   - Click "Upload Document"
   - Fill in required fields:
     - Title: "Test Document"
     - File: Select a PDF
     - Document Type: Select any type
     - Leave dates empty (or fill them in)
   - Click Upload
   - **Expected:** ✓ Upload succeeds

4. **Check Browser Console**
   ```
   Open DevTools → Console
   Look for: "Document data validated - ready to upload"
   ```

5. **Verify Database**
   ```sql
   SELECT id, title, file_name, uploaded_by, ai_enabled
   FROM documents
   ORDER BY uploaded_at DESC
   LIMIT 5;
   ```

## Potential Causes of Stack Depth Error

If the error persists after these fixes, check for:

### 1. React Query Infinite Loops

**Check for:**
- Query keys that change on every render
- `onSuccess` callbacks that trigger new queries
- `invalidateQueries` in component body (should be in callbacks only)

**Fix:** Ensure queries are properly memoized

### 2. Circular Dependencies in User Object

**Check in browser console:**
```javascript
console.log(JSON.stringify(user));
```

If this fails, the user object has circular references.

**Fix:**
```jsx
uploaded_by: String(user.email || user.id || 'unknown')
```
(Already applied)

### 3. Supabase Client Issues

**Check Supabase configuration:**
```bash
# Check if Supabase is responding
curl http://127.0.0.1:55421/rest/v1/documents \
  -H "apikey: YOUR_ANON_KEY" \
  -H "Authorization: Bearer YOUR_ANON_KEY"
```

**Restart Supabase if needed:**
```bash
supabase stop
supabase start
```

### 4. Browser Extensions

**Disable extensions temporarily:**
- React DevTools
- Redux DevTools
- Other debugging extensions

Sometimes these can cause stack overflow errors.

### 5. Large Files

**Check file size:**
```jsx
console.log('File size:', selectedFile.size, 'bytes');
```

If > 50MB, the issue might be file size limits.

## Debugging Steps

### Step 1: Enable Console Logging

The fix includes console logs. Check for:

```
Document data validated - ready to upload
```

If you see this but still get errors, the issue is in the Supabase insert.

### Step 2: Test with Minimal Data

Try uploading with:
- Shortest possible title ("Test")
- No description
- No tags
- No related entity
- No dates
- Smallest possible file

If this works, gradually add fields back to identify the problematic one.

### Step 3: Check Network Tab

In DevTools → Network:
1. Filter by "documents"
2. Try to upload
3. Check the request payload
4. Check the response

Look for:
- Request payload size
- Any circular structure warnings
- Specific error messages from server

### Step 4: Test Database Connection

```bash
# Connect to Supabase locally
supabase db reset

# Test insert directly
INSERT INTO documents (title, file_url, file_name, document_type, access_level)
VALUES ('Test', 'https://test.com/file.pdf', 'test.pdf', 'other', 'admin_only');
```

If direct SQL works but API doesn't, the issue is in the client.

## Files Modified

1. `/src/components/documents/DocumentUploadDialog.jsx`
   - Removed spread operator
   - Added explicit field mapping
   - Added type conversions
   - Added serialization validation
   - Improved error handling

2. `/src/components/mobile/MobileDateTimePicker.jsx`
   - Fixed date handling (previous fix)

## Rollback

If issues persist, revert changes:

```bash
git diff HEAD -- src/components/documents/DocumentUploadDialog.jsx
git checkout HEAD -- src/components/documents/DocumentUploadDialog.jsx
```

## Additional Notes

- The fix ensures all data is primitive types (no functions, no objects with circular refs)
- Tags are explicitly converted to string array
- All user-provided data is type-cast for safety
- Dates properly handle null vs empty string
- ai_analysis field only added when needed (not set to undefined)

## Next Steps if Error Persists

1. **Check Browser Console** - Look for the exact error stack trace
2. **Test in Incognito Mode** - Rules out browser extension issues
3. **Try Different Browser** - Rules out browser-specific issues
4. **Check Supabase Logs** - Look for server-side errors
5. **Reduce Payload Size** - Try with minimal fields first
6. **Contact Support** - With console logs and network trace

---

**Fixed:** 2026-01-15
**Status:** Ready for testing
**Files Modified:** 1
**Tests Added:** 2
