/**
 * Form Validation - Mauser Website
 * Handles form validation and submission
 * Compatible with Mustache templating
 */

const MauserForms = (function() {
    'use strict';

    // Validation rules
    const validators = {
        required: (value) => ({
            valid: value.trim().length > 0,
            message: 'Este campo é obrigatório'
        }),

        email: (value) => ({
            valid: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
            message: 'Por favor, introduza um email válido'
        }),

        phone: (value) => ({
            valid: /^(\+351)?[0-9]{9}$/.test(value.replace(/\s/g, '')),
            message: 'Por favor, introduza um número de telefone válido'
        }),

        minLength: (value, min) => ({
            valid: value.length >= min,
            message: `Mínimo de ${min} caracteres`
        }),

        maxLength: (value, max) => ({
            valid: value.length <= max,
            message: `Máximo de ${max} caracteres`
        }),

        match: (value, otherFieldId) => {
            const otherField = document.getElementById(otherFieldId);
            return {
                valid: otherField && value === otherField.value,
                message: 'Os campos não coincidem'
            };
        },

        nif: (value) => {
            // Portuguese NIF validation
            const nif = value.replace(/\s/g, '');
            if (!/^[0-9]{9}$/.test(nif)) {
                return { valid: false, message: 'NIF deve ter 9 dígitos' };
            }
            
            const checkDigit = parseInt(nif[8]);
            let sum = 0;
            for (let i = 0; i < 8; i++) {
                sum += parseInt(nif[i]) * (9 - i);
            }
            const remainder = sum % 11;
            const expectedCheck = remainder < 2 ? 0 : 11 - remainder;
            
            return {
                valid: checkDigit === expectedCheck,
                message: 'NIF inválido'
            };
        },

        postalCode: (value) => ({
            valid: /^[0-9]{4}-[0-9]{3}$/.test(value),
            message: 'Código postal inválido (ex: 1000-001)'
        }),

        password: (value) => {
            const hasMinLength = value.length >= 8;
            const hasUpperCase = /[A-Z]/.test(value);
            const hasLowerCase = /[a-z]/.test(value);
            const hasNumber = /[0-9]/.test(value);

            return {
                valid: hasMinLength && hasUpperCase && hasLowerCase && hasNumber,
                message: 'Password deve ter mínimo 8 caracteres, maiúscula, minúscula e número'
            };
        }
    };

    // Validate a single field
    function validateField(field) {
        const rules = (field.dataset.validate || '').split('|').filter(Boolean);
        const value = field.value;
        const errors = [];

        for (const rule of rules) {
            const [ruleName, ruleParam] = rule.split(':');
            const validator = validators[ruleName];

            if (validator) {
                const result = validator(value, ruleParam);
                if (!result.valid) {
                    errors.push(result.message);
                    break; // Stop at first error
                }
            }
        }

        return {
            valid: errors.length === 0,
            errors
        };
    }

    // Display field error
    function showFieldError(field, message) {
        removeFieldError(field);

        field.classList.add('is-invalid');
        field.style.borderColor = '#dc3545';

        const errorEl = document.createElement('div');
        errorEl.className = 'field-error';
        errorEl.style.cssText = `
            color: #dc3545;
            font-size: 12px;
            margin-top: 4px;
        `;
        errorEl.textContent = message;

        field.parentNode.appendChild(errorEl);
    }

    // Remove field error
    function removeFieldError(field) {
        field.classList.remove('is-invalid');
        field.style.borderColor = '';
        
        const existingError = field.parentNode.querySelector('.field-error');
        if (existingError) {
            existingError.remove();
        }
    }

    // Show field success
    function showFieldSuccess(field) {
        removeFieldError(field);
        field.classList.add('is-valid');
        field.style.borderColor = '#28a745';
    }

    // Validate entire form
    function validateForm(form) {
        const fields = form.querySelectorAll('[data-validate]');
        let isValid = true;
        let firstInvalid = null;

        fields.forEach(field => {
            const result = validateField(field);
            
            if (result.valid) {
                showFieldSuccess(field);
            } else {
                showFieldError(field, result.errors[0]);
                isValid = false;
                if (!firstInvalid) firstInvalid = field;
            }
        });

        // Focus first invalid field
        if (firstInvalid) {
            firstInvalid.focus();
        }

        return isValid;
    }

    // Initialize form
    function init(form, options = {}) {
        const formEl = typeof form === 'string' ? document.querySelector(form) : form;
        if (!formEl) return;

        const {
            onSubmit = null,
            validateOnBlur = true,
            validateOnInput = false,
            showLoadingOnSubmit = true
        } = options;

        // Validate on blur
        if (validateOnBlur) {
            formEl.querySelectorAll('[data-validate]').forEach(field => {
                field.addEventListener('blur', () => {
                    const result = validateField(field);
                    if (result.valid) {
                        showFieldSuccess(field);
                    } else {
                        showFieldError(field, result.errors[0]);
                    }
                });
            });
        }

        // Validate on input (with debounce)
        if (validateOnInput) {
            formEl.querySelectorAll('[data-validate]').forEach(field => {
                field.addEventListener('input', Mauser.utils.debounce(() => {
                    if (field.value.length > 0) {
                        const result = validateField(field);
                        if (result.valid) {
                            showFieldSuccess(field);
                        } else {
                            showFieldError(field, result.errors[0]);
                        }
                    }
                }, 300));
            });
        }

        // Handle submit
        formEl.addEventListener('submit', async (e) => {
            e.preventDefault();

            if (!validateForm(formEl)) {
                Mauser.toast.error('Por favor, corrija os erros no formulário');
                return;
            }

            const submitBtn = formEl.querySelector('[type="submit"]');
            let originalBtnText = '';

            if (showLoadingOnSubmit && submitBtn) {
                originalBtnText = submitBtn.innerHTML;
                submitBtn.disabled = true;
                submitBtn.innerHTML = `
                    <span style="display: inline-flex; align-items: center; gap: 8px;">
                        <svg width="16" height="16" viewBox="0 0 24 24" style="animation: spin 1s linear infinite;">
                            <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2" fill="none" stroke-dasharray="30 60"/>
                        </svg>
                        A processar...
                    </span>
                `;
            }

            try {
                if (onSubmit) {
                    const formData = new FormData(formEl);
                    const data = Object.fromEntries(formData);
                    await onSubmit(data, formEl);
                }
            } catch (error) {
                console.error('Form submission error:', error);
                Mauser.toast.error('Erro ao enviar formulário. Tente novamente.');
            } finally {
                if (submitBtn && originalBtnText) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalBtnText;
                }
            }
        });
    }

    // Add custom validator
    function addValidator(name, fn) {
        validators[name] = fn;
    }

    // Get form data as object
    function getFormData(form) {
        const formEl = typeof form === 'string' ? document.querySelector(form) : form;
        if (!formEl) return {};
        
        const formData = new FormData(formEl);
        return Object.fromEntries(formData);
    }

    // Reset form
    function resetForm(form) {
        const formEl = typeof form === 'string' ? document.querySelector(form) : form;
        if (!formEl) return;

        formEl.reset();
        formEl.querySelectorAll('[data-validate]').forEach(field => {
            removeFieldError(field);
            field.classList.remove('is-valid');
        });
    }

    // Add spin animation
    Mauser.ready(() => {
        const style = document.createElement('style');
        style.textContent = `
            @keyframes spin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
            }
        `;
        document.head.appendChild(style);
    });

    // Public API
    return {
        init,
        validateField,
        validateForm,
        addValidator,
        getFormData,
        resetForm,
        showFieldError,
        removeFieldError
    };

})();

// Make globally available
window.MauserForms = MauserForms;
