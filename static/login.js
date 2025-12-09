// Validate email format
function validateEmail(email) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(email);
}

// Handle form submission
document.querySelector('form').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Get form values
    const email = document.querySelector('#email').value.trim();
    const password = document.querySelector('#password').value;
    
    // Validation checks
    if (!validateEmail(email)) {
        alert('Please enter a valid email address.');
        return;
    }
    
    if (password.length < 6) {
        alert('Password must be at least 6 characters long.');
        return;
    }
    
    const loginData = {
        email: email,
        password: password
    };
    
    try {
        const response = await fetch('/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(loginData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert(result.message);
            console.log("User ID:", result.userId);
            console.log("Access Level:", result.accessLevel);
            // Redirect to dashboard or home page after successful login
            // window.location.href = '/dashboard';
        } else {
            alert(result.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('An error occurred. Please try again.');
    }
});