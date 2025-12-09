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
document.querySelector('form').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Get form values
    const userRole = document.querySelector('#userRole').value;
    const fullName = document.querySelector('input[type="text"]').value.trim();
    const email = document.querySelector('input[type="email"]').value.trim();
    const password = document.querySelector('input[type="password"]').value;
    const phone = document.querySelector('input[type="number"]').value.trim();
    
    // Validation checks
    if (!userRole) {
        alert('Please select your role.');
        return;
    }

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

    const accessLevelMap = {
        'student': 1,
        'teacher': 2,
        'organisation': 3
    };

    const userData = {
        accessLevel: accessLevelMap[userRole],
        fullName : fullName,
        email : email,
        password : password,
        phone: phone
    };

    try {
        const response = await fetch ('/signup', {
            method: 'POST',
            headers: {
                'Content-Type' : 'application/json',
            },
            body: JSON.stringify(userData)
        });

        const result = await response.json();
        if (result.success) {
            alert(result.message);
            console.log("User ID:", result.userId)
            document.querySelector('form').reset();
        } else {
            alert(result.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('An error occurred. Please try again.');
    }
});
