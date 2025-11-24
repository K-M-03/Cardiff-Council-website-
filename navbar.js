const mobileMenu = document.getElementById('mobileMenu');
const navbarlinks = document.getElementById('navbarlinks')
const links = document.querySelectorAll('.navbarlinks a');

mobileMenu.addEventListener('click', () => {
    navbarlinks.classList.toggle('active');
    mobileMenu.textContent = navbarlinks.classList.contains('active') ? 'x' : '☰';
})