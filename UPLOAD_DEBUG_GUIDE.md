# Document Upload Debugging Guide

## Current Error

```
Upload failed: Data structure error. Please try again or contact support.
```

This means `JSON.stringify(docData)` is failing, indicating a circular reference or non-serializable value.

## Debug Steps

### Step 1: Check Browser Console

1. **Open the app** in your browser
2. **Open DevTools** (F12 or Right-click → Inspect)
3. **Go to Console tab**
4. **Clear console** (click the 🚫 icon)
5. **Try to upload a document**

### Step 2: Look for These Logs

The code now logs detailed information. Look for:

```
User info: { hasEmail: true, hasId: true, email: "...", id: "..." }
File uploaded: { file_url: "...", file_name: "..." }
Safe user ID extracted: ...
=== Document Data Debug ===
✓ title: string
✓ description: ...
✓ document_type: string
✓ related_entity_type: ...
✓ related_entity_id: ...
✓ issue_date: ...
✓ expiry_date: ...
✓ access_level: string
✓ tags: object
✓ file_url: string
✓ file_name: string
✓ file_size: number
✓ file_type: string
✓ uploaded_by: string
✓ uploaded_at: string
✓ ai_enabled: boolean
```

### Step 3: Identify the Problem

**If you see `✗ [field] FAILED`:**
- That field contains a circular reference or non-serializable value
- Check the "Problematic value:" log below it

**Common culprits:**
- `uploaded_by` - if user object has circular refs
- `tags` - if tags contain objects instead of strings
- `ai_analysis` - if improperly structured
- `related_entity_id` - if entity object instead of string

### Step 4: Test Data Structure Manually

Open browser console and run:

```javascript
// Test 1: Check if basic structure works
const testDoc = {
  title: 'Test',
  description: null,
  document_type: 'other',
  issue_date: null,
  expiry_date: null,
  tags: ['test'],
  file_url: 'https://example.com/test.pdf',
  file_name: 'test.pdf',
  file_size: 1024,
  file_type: 'application/pdf',
  uploaded_by: 'test@example.com',
  uploaded_at: new Date().toISOString(),
  ai_enabled: false
};

try {
  JSON.stringify(testDoc);
  console.log('✓ Basic structure works');
} catch (err) {
  console.error('✗ Basic structure failed:', err);
}
```

If this works, the issue is with the actual data being passed.

### Step 5: Check User Object

In browser console:

```javascript
// Check if user object is serializable
try {
  JSON.stringify(user);
  console.log('✓ User object is serializable');
} catch (err) {
  console.error('✗ User object has circular reference');
  console.log('User keys:', Object.keys(user));
}
```

If user has circular refs, the code should handle it with `safeUserId` extraction.

### Step 6: Check Form Data

In browser console while on the upload page:

```javascript
// Check formData state
console.log('Form data:', formData);
console.log('Tags:', formData.tags);
console.log('Tags are array?', Array.isArray(formData.tags));
console.log('Tags contents:', formData.tags?.map(t => ({ type: typeof t, value: t })));
```

Check if tags contain strings or objects.

## Quick Fixes to Try

### Fix 1: Clear Browser Cache

```
DevTools → Application → Clear Storage → Clear site data
```

Then refresh and try again.

### Fix 2: Try Minimal Upload

Upload with:
- Title: "Test" (no special characters)
- File: Smallest PDF possible
- Leave all optional fields empty
- Don't select any related entity
- Don't add any tags
- Leave dates empty

If this works, gradually add fields back to find the problematic one.

### Fix 3: Check Related Entity

If you selected a related entity:
1. Try uploading without selecting a related entity
2. Set "Link to Entity" to "None"

The entity ID might be an object instead of a string.

### Fix 4: Check Tags

If you added tags:
1. Try uploading without any tags
2. Clear the tags field completely

Tags might contain objects instead of strings.

### Fix 5: Disable AI Extraction

Uncheck "Enable AI data extraction" and try again.

The `ai_analysis` object might have issues.

## What to Report

If the issue persists, copy and paste these from browser console:

1. **The debug output:**
   ```
   Look for "=== Document Data Debug ===" section
   Copy everything from there to the next error
   ```

2. **Any `✗ FAILED` messages:**
   ```
   Copy the field name and error message
   ```

3. **The full error:**
   ```
   Copy the complete error message from console
   ```

4. **Form state:**
   - What values did you enter in each field?
   - Did you select a related entity?
   - Did you add tags?
   - Did you enable AI extraction?

## Expected Console Output (Success)

When everything works, you should see:

```
User info: { hasEmail: true, hasId: true, email: "your@email.com", id: "..." }
File uploaded: { file_url: "https://...", file_name: "document.pdf" }
Safe user ID extracted: your@email.com
=== Document Data Debug ===
✓ title: string
✓ description: object (null)
✓ document_type: string
✓ related_entity_type: object (null)
✓ related_entity_id: object (null)
✓ issue_date: object (null)
✓ expiry_date: object (null)
✓ access_level: string
✓ tags: object
✓ file_url: string
✓ file_name: string
✓ file_size: number
✓ file_type: string
✓ uploaded_by: string
✓ uploaded_at: string
✓ ai_enabled: boolean
✓ Document data validated - ready to upload
Data preview: {"title":"Test Document","description":null,...
```

## Next Steps

1. **Try the quick fixes above**
2. **Check browser console for the detailed logs**
3. **Report what you find** from the console output

The detailed logging will show exactly which field is causing the problem!

---

**Note:** The code has been updated with extensive debugging. The console will now show you exactly which field has the circular reference or serialization issue.
