# Document Upload Date Field Fix

## Problem

When uploading documents with empty Issue Date or Expiry Date fields, the system threw an error:
```
Failed to upload: invalid input syntax for type date: ""
```

This occurred because empty date fields were being sent as empty strings (`""`) to PostgreSQL, which requires either a valid date or `NULL` for date fields.

## Root Cause

1. **MobileDatePicker Components**: The date picker components were passing `e.target.value` directly, which returns an empty string (`""`) when the date field is cleared
2. **Form State Initialization**: Form data was initialized with empty strings for dates instead of `null`
3. **Form Reset**: Reset function also set dates to empty strings

## Fixes Applied

### 1. MobileDatePicker Component (`/src/components/mobile/MobileDateTimePicker.jsx`)

**Before:**
```jsx
<Input
  type="date"
  value={value}
  onChange={(e) => onChange(e.target.value)}
/>
```

**After:**
```jsx
const handleChange = (e) => {
  const newValue = e.target.value;
  // Convert empty string to null for database compatibility
  onChange(newValue === '' ? null : newValue);
};

<Input
  type="date"
  value={value || ''}
  onChange={handleChange}
/>
```

**Applied to:**
- `MobileDatePicker`
- `MobileDateTimePicker`
- `MobileTimePicker`

### 2. DocumentUploadDialog Initial State (`/src/components/documents/DocumentUploadDialog.jsx`)

**Before:**
```jsx
const [formData, setFormData] = useState({
  title: '',
  description: '',
  document_type: 'other',
  expiry_date: '',  // ❌ Empty string
  issue_date: '',   // ❌ Empty string
  access_level: 'admin_only',
  tags: [],
});
```

**After:**
```jsx
const [formData, setFormData] = useState({
  title: '',
  description: '',
  document_type: 'other',
  expiry_date: null,  // ✓ null
  issue_date: null,   // ✓ null
  access_level: 'admin_only',
  tags: [],
});
```

### 3. DocumentUploadDialog Reset Function

**Before:**
```jsx
const resetForm = () => {
  setFormData({
    title: '',
    expiry_date: '',  // ❌ Empty string
    issue_date: '',   // ❌ Empty string
    // ...
  });
};
```

**After:**
```jsx
const resetForm = () => {
  setFormData({
    title: '',
    expiry_date: null,  // ✓ null
    issue_date: null,   // ✓ null
    // ...
  });
};
```

### 4. Document Submission (Already Fixed Previously)

**Before:**
```jsx
const docData = {
  ...formData,  // Would spread issue_date: '', expiry_date: ''
  // ...
};
```

**After:**
```jsx
const docData = {
  ...formData,
  // Convert empty date strings to null for database
  issue_date: formData.issue_date || null,
  expiry_date: formData.expiry_date || null,
  // ...
};
```

## Testing

### Automated Tests

Run the test suite:
```bash
node test-date-fix.js
```

All tests pass:
- ✓ Empty string converts to null
- ✓ Valid date remains unchanged
- ✓ Null value remains null
- ✓ Undefined converts to null
- ✓ Document data object properly formatted

### Manual Testing

1. **Start the frontend:**
   ```bash
   npm run dev
   ```

2. **Navigate to Documents page**

3. **Click "Upload Document"**

4. **Test Case 1: Empty Dates (Fixed)**
   - Fill in Title and select a File
   - **Leave Issue Date and Expiry Date EMPTY**
   - Click Upload
   - **Expected:** ✓ Document uploads successfully
   - **Database:** `issue_date` and `expiry_date` are `NULL`

5. **Test Case 2: With Dates**
   - Fill in Title and select a File
   - Set Issue Date: `2024-01-15`
   - Set Expiry Date: `2024-12-31`
   - Click Upload
   - **Expected:** ✓ Document uploads successfully
   - **Database:** Dates stored correctly

6. **Test Case 3: Mixed (One Empty, One Filled)**
   - Fill in Title and select a File
   - Set Issue Date: `2024-01-15`
   - Leave Expiry Date empty
   - Click Upload
   - **Expected:** ✓ Document uploads successfully
   - **Database:** `issue_date` = `2024-01-15`, `expiry_date` = `NULL`

## Database Schema

The documents table accepts NULL for date fields:

```sql
CREATE TABLE documents (
  id UUID PRIMARY KEY,
  title TEXT NOT NULL,
  issue_date DATE,      -- NULL allowed
  expiry_date DATE,     -- NULL allowed
  -- ... other fields
);
```

## Impact

**Files Modified:**
1. `/src/components/mobile/MobileDateTimePicker.jsx`
2. `/src/components/documents/DocumentUploadDialog.jsx`

**Components Affected:**
- DocumentUploadDialog
- All forms using MobileDatePicker, MobileDateTimePicker, or MobileTimePicker

**Benefits:**
- ✓ No more date validation errors on empty date fields
- ✓ Consistent null handling across all date fields
- ✓ Database integrity maintained (NULL vs empty string)
- ✓ Better user experience (optional dates work correctly)

## Verification

To verify the fix is working:

```bash
# 1. Run automated tests
node test-date-fix.js

# 2. Check database after upload
# In Supabase or psql:
SELECT id, title, issue_date, expiry_date
FROM documents
WHERE issue_date IS NULL OR expiry_date IS NULL;

# Should show documents with NULL dates (not empty strings)
```

## Related Issues

This fix also prevents similar issues in:
- Maintenance event dates
- Inspection dates
- Work order scheduled dates
- Any other forms using the MobileDatePicker components

## Rollback (if needed)

If issues arise, revert these commits:
```bash
git diff HEAD -- src/components/mobile/MobileDateTimePicker.jsx
git diff HEAD -- src/components/documents/DocumentUploadDialog.jsx
```

## Additional Notes

- All three date picker components now handle empty values consistently
- The fix is backward compatible (existing valid dates are unaffected)
- No database migration needed (NULL is already valid)
- Form validation still works for required date fields

---

**Fixed:** 2026-01-15
**Tested:** ✓ Passed all automated tests
**Status:** Ready for production
