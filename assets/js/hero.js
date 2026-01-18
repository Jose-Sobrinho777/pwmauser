/**
 * Hero Section JavaScript
 * Handles email subscription form submission
 */

function handleSubscribe(event) {
    event.preventDefault();
    const email = event.target.querySelector('.email-input').value;
    alert('Obrigado por se registar! Email: ' + email);
    event.target.reset();
}
