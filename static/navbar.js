const mobileMenu = document.getElementById('mobileMenu');
const navbarlinks = document.getElementById('navbarlinks');
const links = document.querySelectorAll('.navbarlinks a');

// mobile menu toggle
// When the hamburger icon is clicked:
//  • Show/Hide the sliding mobile navigation
//  • Switch icon between ☰ (open) and ✕ (close)
mobileMenu.addEventListener('click', () => {
    navbarlinks.classList.toggle('active');
    mobileMenu.textContent = navbarlinks.classList.contains('active') ? '✕' : '☰';
});

// Prevent default refresh
// Highlight the selected link (active state)
// Close the mobile menu after selecting a link (mobile only)
// Logs the target
links.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        links.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        if (window.innerWidth <= 768) {
            navbarlinks.classList.remove('active');
            mobileMenu.textContent = '☰';
        }
        console.log('Navigating to:', link.getAttribute('href'));
    });
});

// Ensures layout consistency when switching between mobile to desktop widths.
window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
        navbarlinks.classList.remove('active');
        mobileMenu.textContent = '☰';
    }
});