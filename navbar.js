const mobileMenu = document.getElementById('mobileMenu');
const navbarlinks = document.getElementById('navbarlinks');
const links = document.querySelectorAll('.navbarlinks a');

mobileMenu.addEventListener('click', () => {
    navbarlinks.classList.toggle('active');
    mobileMenu.textContent = navbarlinks.classList.contains('active') ? '✕' : '☰';
});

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

window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
        navbarlinks.classList.remove('active');
        mobileMenu.textContent = '☰';
    }
});