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

// Real-time password match validation
const password = document.querySelector('#password');
const confirmPassword = document.querySelector('#confirmPassword');
const passwordMatch = document.querySelector('#passwordMatch');

function checkPasswordMatch() {
    if (confirmPassword.value === '') {
        passwordMatch.textContent = '';
        passwordMatch.className = 'password-message';
        return;
    }
    
    if (password.value === confirmPassword.value) {
        passwordMatch.textContent = '✓ Passwords match';
        passwordMatch.className = 'password-message match';
    } else {
        passwordMatch.textContent = '✗ Passwords do not match';
        passwordMatch.className = 'password-message no-match';
    }
}

// Add event listeners for real-time validation
password.addEventListener('input', checkPasswordMatch);
confirmPassword.addEventListener('input', checkPasswordMatch);

// Handle form submission
document.querySelector('form').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Get form values
    const userRole = document.querySelector('#userRole').value;
    const fullName = document.querySelector('#fullName').value.trim();
    const email = document.querySelector('#email').value.trim();
    const passwordValue = password.value;
    const confirmPasswordValue = confirmPassword.value;
    const phone = document.querySelector('#phone').value.trim();
    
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
    
    if (passwordValue.length < 6) {
        alert('Password must be at least 6 characters long.');
        return;
    }
    
    // Check if passwords match
    if (passwordValue !== confirmPasswordValue) {
        alert('Passwords do not match. Please re-enter your password.');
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
        fullName: fullName,
        email: email,
        password: passwordValue,
        phone: phone
    };
    
    try {
        // Sends signup data to Flask backend using POST with JSON payload
        const response = await fetch('/signup', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData)
        });
        
        // Convert server response into JSON
        const result = await response.json();
        
        // Handles success response from backend
        if (result.success) {
            alert(result.message);
            console.log("User ID:", result.userId);
            document.querySelector('form').reset();     // Clears the form inputs after submission
            passwordMatch.textContent = '';  // Clear password match message
        } else {
            alert(result.message);
        }
    } catch (error) {
        console.error('Error:', error); // notifies the user of any errors
        alert('An error occurred. Please try again.');
    }
});
// Reference for posting data: https://www.youtube.com/watch?v=DqyJFV7QJqc