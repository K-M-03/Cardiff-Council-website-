// Validate email format
function validateEmail(email) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(email);
}

// Validate phone number (basic validation)
function validatePhone(phone) {
    if (!phone) return true; // Phone is optional
    const phonePattern = /^[\d\s\-\+\(\)]+$/;
    return phonePattern.test(phone) && phone.replace(/\D/g, '').length >= 10;
}

// Handle form submission
document.querySelector('form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Get form values
    const fullName = document.querySelector('input[type="text"]').value.trim();
    const email = document.querySelector('input[type="email"]').value.trim();
    const password = document.querySelector('input[type="password"]').value;
    const phone = document.querySelector('input[type="number"]').value.trim();
    
    // Validation checks
    if (!fullName) {
        alert('Please enter your full name.');
        return;
    }
    
    if (!validateEmail(email)) {
        alert('Please enter a valid email address.');
        return;
    }
    
    if (password.length < 6) {
        alert('Password must be at least 6 characters long.');
        return;
    }
    
    if (phone && !validatePhone(phone)) {
        alert('Please enter a valid phone number (at least 10 digits).');
        return;
    }

    const userData = {
        fullName : fullName,
        email : email,
        password : password,
        phone: phone
    };
    
    // Success
    alert('Account created successfully!');
    
    // Log the data (for demonstration)
    console.log('Sign Up Data:', {
        fullName: fullName,
        email: email,
        password: password,
        phone: phone
    });
    
    // Reset form
    this.reset();
});
