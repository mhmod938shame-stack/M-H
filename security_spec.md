# Security Specification - MH

## Data Invariants
1. A sale must have a valid `cashierId`.
2. A sale total must match the sum of its items' (price * quantity).
3. Product stock cannot be negative.
4. User roles can only be updated by admins.
5. `createdAt` timestamps are immutable.

## The "Dirty Dozen" Payloads

1. **Identity Spoofing**: Attempt to create a user profile with `role: 'admin'` as an unauthenticated user.
2. **Privilege Escalation**: A cashier attempting to update their own role to 'admin'.
3. **Ghost Product**: Creating a product without a required `category` or with a negative `price`.
4. **Inventory Tampering**: A cashier attempting to delete a product (admin only).
5. **Sales Forgery**: Attempting to create a sale record with a future date or a manipulated `total`.
6. **Self-Assigned Admin**: A new user attempting to create a profile in the `/users` collection with `role: 'admin'` during registration without server-side validation.
7. **PII Leak**: An authenticated cashier attempting to read all documents in the `/users` collection (should only read their own profile, unless they are admin).
8. **Negative Stock**: Attempting to update a product with `stock: -10`.
9. **Shadow Field Injection**: Updating a product with a `discountCode` field that isn't in the schema.
10. **Id Poisoning**: Attempting to create a product with an ID that is 1MB of text.
11. **Timestamp Manipulation**: Updating a sale's `createdAt` field to a different time.
12. **Blanket Query**: Querying for all sales without any filters as a cashier (should be restricted or at least queryable only by owner/admin).

## Test Runner (firestore.rules.test.ts)
(Abstracted tests for security validation)
- `expect(createAdminUser(nonAdmin)).toBeDenied()`
- `expect(updateStock(cashier, -5)).toBeDenied()`
- `expect(deleteProduct(cashier)).toBeDenied()`
- `expect(readAllUsers(cashier)).toBeDenied()`
