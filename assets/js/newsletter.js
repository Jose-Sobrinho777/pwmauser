/**
 * Newsletter Section JavaScript
 * Handles newsletter subscription form submission
 */

function handleNewsletterSubmit(event) {
    event.preventDefault();
    const email = event.target.querySelector('input[type="email"]').value;
    console.log('Newsletter subscription:', email);
    alert(`Obrigado! Subscrito com: ${email}`);
    event.target.reset();
}
