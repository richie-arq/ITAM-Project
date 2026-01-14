UPDATE users SET password_hash = '$2b$12$l4iZ6Azm7N9n5gI3lk3j0.jTQpiWFqkoSl.fKy/pxdY2jYay/whK2' WHERE email = 'admin@example.com';
SELECT email, password_hash FROM users WHERE email = 'admin@example.com';
