-- Reset superadmin password to Super@123
UPDATE users 
SET password_hash = '$2b$12$lRlEp3S8BTaaSe9YrAQDFuV8WUZoHkgkntzzZLU5J.pDevIYsUISe'
WHERE username = 'superadmin';

-- Verify update
SELECT username, email, role, 
       substring(password_hash from 1 for 20) as hash_preview
FROM users 
WHERE username = 'superadmin';
